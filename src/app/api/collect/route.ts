import { NextRequest, NextResponse } from "next/server";
import { supabaseServiceRole } from "@/lib/supabase";
import { getAccount, getAllMedia, getComments } from "@/lib/instagram";

export async function GET(req: NextRequest) {
  return handler(req);
}

export async function POST(req: NextRequest) {
  return handler(req);
}

async function handler(req: NextRequest) {
  const cronSecret = process.env.CRON_SECRET;
  if (cronSecret) {
    const auth = req.headers.get("authorization");
    if (auth !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  const token = process.env.INSTAGRAM_ACCESS_TOKEN;
  if (!token) {
    return NextResponse.json(
      { error: "INSTAGRAM_ACCESS_TOKEN not configured" },
      { status: 500 }
    );
  }

  const db = supabaseServiceRole();
  const now = new Date().toISOString();

  try {
    // 1. Account stats
    const account = await getAccount(token);

    await db.from("instagram_follower_snapshots").insert({
      followers_count: account.followers_count,
      following_count: account.follows_count,
      media_count: account.media_count,
    });

    // 2. All media
    const posts = await getAllMedia(account.id, token);

    for (const post of posts) {
      // Upsert post (keeps latest counts)
      await db.from("instagram_posts").upsert({
        id: post.id,
        shortcode: post.shortcode ?? null,
        caption: post.caption ?? null,
        media_type: post.media_type,
        media_url: post.media_url ?? null,
        thumbnail_url: post.thumbnail_url ?? null,
        permalink: post.permalink,
        posted_at: post.timestamp,
        like_count: post.like_count ?? 0,
        comments_count: post.comments_count ?? 0,
        last_synced_at: now,
      });

      // Daily snapshot (for trend tracking)
      await db.from("instagram_post_snapshots").insert({
        post_id: post.id,
        like_count: post.like_count ?? 0,
        comments_count: post.comments_count ?? 0,
        collected_at: now,
      });
    }

    // 3. Comments for 15 most recent posts
    const recentPosts = posts
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, 15);

    let totalComments = 0;
    for (const post of recentPosts) {
      const comments = await getComments(post.id, token);
      totalComments += comments.length;

      for (const c of comments) {
        await db.from("instagram_comments").upsert({
          id: c.id,
          post_id: post.id,
          text: c.text,
          username: c.username ?? null,
          commented_at: c.timestamp,
          like_count: c.like_count ?? 0,
          collected_at: now,
        });
      }
    }

    return NextResponse.json({
      success: true,
      synced_at: now,
      account: account.username,
      followers: account.followers_count,
      posts_synced: posts.length,
      comments_synced: totalComments,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
