const BASE = "https://graph.instagram.com/v22.0";

export interface IGAccount {
  id: string;
  username: string;
  followers_count: number;
  follows_count: number;
  media_count: number;
}

export interface IGMedia {
  id: string;
  shortcode?: string;
  caption?: string;
  media_type: string;
  media_url?: string;
  thumbnail_url?: string;
  permalink: string;
  timestamp: string;
  like_count?: number;
  comments_count?: number;
}

export interface IGComment {
  id: string;
  text: string;
  username?: string;
  timestamp: string;
  like_count?: number;
}

async function igFetch(path: string, token: string) {
  const res = await fetch(`${BASE}${path}&access_token=${token}`);
  const data = await res.json();
  if (data.error) throw new Error(`Instagram API: ${data.error.message}`);
  return data;
}

export async function getAccount(token: string): Promise<IGAccount> {
  return igFetch(
    "/me?fields=id,username,followers_count,follows_count,media_count",
    token
  );
}

export async function getMediaPage(
  userId: string,
  token: string,
  cursor?: string
): Promise<{ data: IGMedia[]; paging?: { cursors?: { after?: string }; next?: string } }> {
  const after = cursor ? `&after=${cursor}` : "";
  return igFetch(
    `/${userId}/media?fields=id,shortcode,caption,media_type,media_url,thumbnail_url,permalink,timestamp,like_count,comments_count&limit=50${after}`,
    token
  );
}

export async function getAllMedia(userId: string, token: string): Promise<IGMedia[]> {
  const results: IGMedia[] = [];
  let cursor: string | undefined;

  // fetch up to 200 posts (4 pages of 50)
  for (let page = 0; page < 4; page++) {
    const res = await getMediaPage(userId, token, cursor);
    results.push(...(res.data ?? []));
    if (!res.paging?.next) break;
    cursor = res.paging?.cursors?.after;
    if (!cursor) break;
  }
  return results;
}

export async function getComments(
  mediaId: string,
  token: string
): Promise<IGComment[]> {
  try {
    const res = await igFetch(
      `/${mediaId}/comments?fields=id,text,username,timestamp,like_count`,
      token
    );
    return res.data ?? [];
  } catch {
    return [];
  }
}
