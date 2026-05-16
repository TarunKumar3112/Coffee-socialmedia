import { Suspense } from "react";
import { createClient } from "@supabase/supabase-js";
import { FollowerChart } from "@/components/FollowerChart";
import { EngagementChart } from "@/components/EngagementChart";
import { PostsTable } from "@/components/PostsTable";
import { CommentsTable } from "@/components/CommentsTable";
import { SyncButton } from "@/components/SyncButton";
import { FilterBar } from "@/components/FilterBar";
import { EngagementRateChart } from "@/components/EngagementRateChart";
import { GrowthRateChart } from "@/components/GrowthRateChart";
import { LikesTimelineChart } from "@/components/LikesTimelineChart";
import { MediaTypeChart } from "@/components/MediaTypeChart";
import { HashtagTable } from "@/components/HashtagTable";
import { BestTimeHeatmap } from "@/components/BestTimeHeatmap";
import { Pagination } from "@/components/Pagination";

function db() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}

function fmt(n: number) {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + "M";
  if (n >= 1_000) return (n / 1_000).toFixed(1) + "K";
  return n.toLocaleString();
}

export const revalidate = 0;

const POSTS_PER_PAGE = 10;

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;

  const fromDate = typeof sp.from === "string" ? sp.from : undefined;
  const toDate = typeof sp.to === "string" ? sp.to : undefined;
  const mediaType = typeof sp.type === "string" ? sp.type : undefined;
  const queryText = typeof sp.q === "string" ? sp.q : undefined;
  const pageNum = typeof sp.page === "string" ? Math.max(1, parseInt(sp.page) || 1) : 1;

  const supabase = db();

  // All posts (unfiltered) for analytics charts
  const allPostsQuery = supabase
    .from("instagram_posts")
    .select("id, media_type, caption, posted_at, like_count, comments_count")
    .order("posted_at", { ascending: true });

  // Filtered posts for table (with pagination)
  let filteredQuery = supabase
    .from("instagram_posts")
    .select("id, permalink, media_type, caption, posted_at, like_count, comments_count", {
      count: "exact",
    })
    .order("posted_at", { ascending: false })
    .range((pageNum - 1) * POSTS_PER_PAGE, pageNum * POSTS_PER_PAGE - 1);

  if (fromDate) filteredQuery = filteredQuery.gte("posted_at", fromDate);
  if (toDate) filteredQuery = filteredQuery.lte("posted_at", toDate);
  if (mediaType) filteredQuery = filteredQuery.eq("media_type", mediaType);
  if (queryText) filteredQuery = filteredQuery.ilike("caption", `%${queryText}%`);

  const [
    { data: latestSnap },
    { data: followerHistory },
    { data: allPosts },
    { data: filteredPosts, count: postsCount },
    { data: comments },
  ] = await Promise.all([
    supabase
      .from("instagram_follower_snapshots")
      .select("followers_count, following_count, media_count, collected_at")
      .order("collected_at", { ascending: false })
      .limit(1)
      .single(),
    supabase
      .from("instagram_follower_snapshots")
      .select("followers_count, collected_at")
      .order("collected_at", { ascending: true })
      .limit(60),
    allPostsQuery,
    filteredQuery,
    supabase
      .from("instagram_comments")
      .select("id, text, username, commented_at, like_count, post_id")
      .order("commented_at", { ascending: false })
      .limit(50),
  ]);

  // ── Derived: follower stats ───────────────────────────────────────
  const followers = latestSnap?.followers_count ?? 0;
  const sevenDaysAgo = new Date(Date.now() - 7 * 86_400_000);
  const oldSnap = (followerHistory ?? [])
    .filter((s) => new Date(s.collected_at) <= sevenDaysAgo)
    .at(-1);
  const growth7d = oldSnap ? followers - oldSnap.followers_count : null;

  // ── Derived: totals ───────────────────────────────────────────────
  const totalLikes = (allPosts ?? []).reduce((s, p) => s + (p.like_count ?? 0), 0);
  const totalComments = (comments ?? []).length;
  const postCount = (allPosts ?? []).length;

  // ── Derived: engagement rate ──────────────────────────────────────
  const avgEngRate =
    followers > 0 && postCount > 0
      ? ((totalLikes + (allPosts ?? []).reduce((s, p) => s + (p.comments_count ?? 0), 0)) /
          (followers * postCount)) *
        100
      : 0;

  // ── Derived: estimated reach per post ────────────────────────────
  // Rough estimate: organic reach ≈ 15% of followers
  const estReachPerPost = Math.round(followers * 0.15);

  // ── Chart data: follower growth ───────────────────────────────────
  const followerChartData = (followerHistory ?? []).map((s) => ({
    date: new Date(s.collected_at).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
    }),
    followers: s.followers_count,
  }));

  // ── Chart data: engagement per post (top 12 for bar chart) ───────
  const engagementChartData = (allPosts ?? [])
    .slice()
    .sort((a, b) => (b.like_count ?? 0) - (a.like_count ?? 0))
    .slice(0, 12)
    .map((p, i) => ({
      label: `#${i + 1}`,
      likes: p.like_count ?? 0,
      comments: p.comments_count ?? 0,
    }));

  // ── Chart data: engagement rate per post over time ───────────────
  const engRateData = (allPosts ?? [])
    .filter((p) => p.posted_at)
    .slice(-40)
    .map((p) => ({
      date: new Date(p.posted_at!).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
      }),
      rate:
        followers > 0
          ? (((p.like_count ?? 0) + (p.comments_count ?? 0)) / followers) * 100
          : 0,
    }));

  // ── Chart data: follower growth rate % ───────────────────────────
  const growthRateData = (followerHistory ?? [])
    .map((snap, i, arr) => {
      if (i === 0) return null;
      const prev = arr[i - 1];
      const pct =
        prev.followers_count > 0
          ? ((snap.followers_count - prev.followers_count) / prev.followers_count) * 100
          : 0;
      return {
        date: new Date(snap.collected_at).toLocaleDateString("en-GB", {
          day: "numeric",
          month: "short",
        }),
        growth: parseFloat(pct.toFixed(3)),
      };
    })
    .filter(Boolean) as { date: string; growth: number }[];

  // ── Chart data: likes timeline ────────────────────────────────────
  const likesTimelineData = (allPosts ?? []).map((p) => ({
    date: new Date(p.posted_at ?? Date.now()).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
    }),
    likes: p.like_count ?? 0,
    comments: p.comments_count ?? 0,
  }));

  // ── Media type breakdown ──────────────────────────────────────────
  const mediaBreakdown = Object.values(
    (allPosts ?? []).reduce(
      (acc, p) => {
        const t = p.media_type;
        if (!acc[t]) acc[t] = { type: t, count: 0, totalLikes: 0, totalComments: 0 };
        acc[t].count++;
        acc[t].totalLikes += p.like_count ?? 0;
        acc[t].totalComments += p.comments_count ?? 0;
        return acc;
      },
      {} as Record<string, { type: string; count: number; totalLikes: number; totalComments: number }>
    )
  ).map((d) => ({
    type: d.type,
    count: d.count,
    avgLikes: Math.round(d.totalLikes / d.count),
    avgComments: Math.round(d.totalComments / d.count),
    avgEngagement: Math.round((d.totalLikes + d.totalComments) / d.count),
  }));

  // ── Hashtag performance ───────────────────────────────────────────
  const hashtagMap = new Map<string, { count: number; totalLikes: number; totalComments: number }>();
  for (const post of allPosts ?? []) {
    const tags = (post.caption ?? "").match(/#[\wÀ-ſ]+/g) ?? [];
    for (const rawTag of tags) {
      const tag = rawTag.toLowerCase();
      const e = hashtagMap.get(tag) ?? { count: 0, totalLikes: 0, totalComments: 0 };
      hashtagMap.set(tag, {
        count: e.count + 1,
        totalLikes: e.totalLikes + (post.like_count ?? 0),
        totalComments: e.totalComments + (post.comments_count ?? 0),
      });
    }
  }
  const hashtagData = Array.from(hashtagMap.entries())
    .map(([tag, s]) => ({
      tag,
      count: s.count,
      avgLikes: Math.round(s.totalLikes / s.count),
      avgComments: Math.round(s.totalComments / s.count),
    }))
    .sort((a, b) => b.avgLikes - a.avgLikes)
    .slice(0, 20);

  // ── Best time heatmap ─────────────────────────────────────────────
  const heatmapEngagement: number[][] = Array.from({ length: 7 }, () => Array(24).fill(0));
  const heatmapCount: number[][] = Array.from({ length: 7 }, () => Array(24).fill(0));
  for (const post of allPosts ?? []) {
    if (!post.posted_at) continue;
    const d = new Date(post.posted_at);
    const day = d.getDay();
    const hour = d.getHours();
    heatmapEngagement[day][hour] += (post.like_count ?? 0) + (post.comments_count ?? 0);
    heatmapCount[day][hour]++;
  }
  const heatmapAvg = heatmapEngagement.map((row, d) =>
    row.map((total, h) => (heatmapCount[d][h] > 0 ? total / heatmapCount[d][h] : 0))
  );

  // ── Pagination ────────────────────────────────────────────────────
  const totalPages = Math.max(1, Math.ceil((postsCount ?? 0) / POSTS_PER_PAGE));

  // ── Last sync ─────────────────────────────────────────────────────
  const lastSync = latestSnap?.collected_at
    ? new Date(latestSnap.collected_at).toLocaleString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : null;

  const hasFilters = fromDate || toDate || mediaType || queryText;

  return (
    <div className="min-h-screen bg-white">

      {/* ─── Header ─────────────────────────────────────────────── */}
      <header
        className="relative overflow-hidden"
        style={{
          background: "linear-gradient(135deg, #1c1009 0%, #3d1f0d 50%, #5a2e0f 100%)",
        }}
      >
        <div
          className="absolute -top-16 -right-16 w-64 h-64 rounded-full opacity-[0.06]"
          style={{ border: "40px solid #c47a3a" }}
        />
        <div
          className="absolute -bottom-24 -left-12 w-80 h-80 rounded-full opacity-[0.04]"
          style={{ border: "50px solid #d4a574" }}
        />

        <div className="relative max-w-7xl mx-auto px-6 py-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2.5 mb-1">
                <span className="text-2xl select-none">☕</span>
                <h1 className="font-serif text-2xl font-bold text-[#f7f0e6] tracking-wide">
                  One Estate Coffee
                </h1>
              </div>
              <p className="text-latte/70 text-sm pl-9">Instagram Analytics Dashboard</p>
              <div className="flex items-center gap-3 pl-9 mt-2">
                <a
                  href="https://www.instagram.com/oneestatecoffee"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs text-latte/60 hover:text-latte transition-colors"
                >
                  <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                  </svg>
                  @oneestatecoffee
                </a>
                {lastSync && (
                  <>
                    <span className="text-latte/20">·</span>
                    <span className="text-xs text-latte/50">Last sync: {lastSync}</span>
                  </>
                )}
              </div>
            </div>
            <SyncButton />
          </div>

          {/* Hero follower stat */}
          {followers > 0 && (
            <div className="mt-8 flex items-end gap-8 flex-wrap">
              <div>
                <p className="text-latte/50 text-xs uppercase tracking-widest mb-1">Followers</p>
                <p className="font-serif text-5xl font-bold text-[#f7f0e6] leading-none">
                  {fmt(followers)}
                </p>
                {growth7d !== null && (
                  <p
                    className={`text-sm mt-1.5 font-medium ${
                      growth7d >= 0 ? "text-emerald-400" : "text-red-400"
                    }`}
                  >
                    {growth7d >= 0 ? "▲" : "▼"} {Math.abs(growth7d).toLocaleString()} this week
                  </p>
                )}
              </div>
              {latestSnap?.following_count && (
                <div className="pb-1">
                  <p className="text-latte/40 text-xs uppercase tracking-widest mb-1">Following</p>
                  <p className="text-2xl font-bold text-latte/80">
                    {fmt(latestSnap.following_count)}
                  </p>
                </div>
              )}
              {latestSnap?.media_count && (
                <div className="pb-1">
                  <p className="text-latte/40 text-xs uppercase tracking-widest mb-1">Posts</p>
                  <p className="text-2xl font-bold text-latte/80">
                    {fmt(latestSnap.media_count)}
                  </p>
                </div>
              )}
              {avgEngRate > 0 && (
                <div className="pb-1">
                  <p className="text-latte/40 text-xs uppercase tracking-widest mb-1">Avg Eng. Rate</p>
                  <p className="text-2xl font-bold text-caramel">{avgEngRate.toFixed(2)}%</p>
                </div>
              )}
            </div>
          )}
        </div>
      </header>

      {/* ─── Main ───────────────────────────────────────────────── */}
      <main className="max-w-7xl mx-auto px-6 py-8 space-y-6">

        {/* ── Stat cards ── */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          <StatCard
            icon="👥"
            label="Followers"
            value={followers ? fmt(followers) : "—"}
            sub={
              growth7d !== null
                ? `${growth7d >= 0 ? "+" : ""}${growth7d.toLocaleString()} (7d)`
                : "Sync to start"
            }
            positive={growth7d !== null ? growth7d >= 0 : undefined}
          />
          <StatCard
            icon="♥"
            label="Total Likes"
            value={totalLikes ? fmt(totalLikes) : "—"}
            sub={`across ${postCount} posts`}
          />
          <StatCard
            icon="💬"
            label="Comments"
            value={totalComments ? fmt(totalComments) : "—"}
            sub="from last 50 fetched"
          />
          <StatCard
            icon="📷"
            label="Media Count"
            value={latestSnap?.media_count ? fmt(latestSnap.media_count) : "—"}
            sub="total posts on page"
          />
          <StatCard
            icon="📊"
            label="Avg Eng. Rate"
            value={avgEngRate > 0 ? avgEngRate.toFixed(2) + "%" : "—"}
            sub="(likes+comments)/followers"
            positive={avgEngRate >= 1}
          />
          <StatCard
            icon="👁"
            label="Est. Reach"
            value={estReachPerPost > 0 ? fmt(estReachPerPost) : "—"}
            sub="per post ~15% of followers"
          />
        </div>

        {/* ── Section: Follower Trends ── */}
        <SectionTitle>Follower Trends</SectionTitle>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <DashCard title="Follower Growth" subtitle="Last 60 syncs">
            <FollowerChart data={followerChartData} />
          </DashCard>
          <DashCard title="Follower Growth Rate %" subtitle="Sync-over-sync change">
            <GrowthRateChart data={growthRateData} />
          </DashCard>
        </div>

        {/* ── Section: Content Performance ── */}
        <SectionTitle>Content Performance</SectionTitle>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <DashCard title="Engagement Rate per Post" subtitle="(likes+comments) / followers">
            <EngagementRateChart data={engRateData} avg={avgEngRate} />
          </DashCard>
          <DashCard title="Likes & Comments Timeline" subtitle="Per post, sorted by date">
            <LikesTimelineChart data={likesTimelineData} />
          </DashCard>
        </div>

        {/* ── Section: Post Breakdown ── */}
        <SectionTitle>Post Breakdown</SectionTitle>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <DashCard title="Media Type Performance" subtitle="Avg engagement by content type">
            <MediaTypeChart data={mediaBreakdown} />
          </DashCard>
          <DashCard title="Top Hashtags" subtitle="By avg likes on tagged posts">
            <HashtagTable data={hashtagData} />
          </DashCard>
        </div>

        {/* ── Section: Posting Schedule ── */}
        <SectionTitle>Best Time to Post</SectionTitle>
        <DashCard
          title="Engagement Heatmap"
          subtitle="Average engagement by day & hour of post"
        >
          <BestTimeHeatmap data={heatmapAvg} countData={heatmapCount} />
        </DashCard>

        {/* ── Section: Top Engagement (original bar chart) ── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <DashCard title="Top 12 Posts by Likes" subtitle="Likes vs comments">
            <EngagementChart data={engagementChartData} />
          </DashCard>
          <DashCard title="Recent Comments" subtitle="Latest from your audience">
            <CommentsTable comments={comments ?? []} />
          </DashCard>
        </div>

        {/* ── Section: Posts Table ── */}
        <SectionTitle>
          Posts
          {hasFilters && (
            <span className="ml-2 text-xs font-normal text-caramel bg-caramel/10 px-2 py-0.5 rounded-full">
              filtered
            </span>
          )}
        </SectionTitle>
        <DashCard
          title={`All Posts`}
          subtitle={`${postsCount ?? 0} total · page ${pageNum} of ${totalPages} · sorted by date`}
        >
          <Suspense fallback={null}>
            <FilterBar from={fromDate} to={toDate} type={mediaType} q={queryText} />
          </Suspense>
          <div className="mt-4">
            <PostsTable posts={filteredPosts ?? []} followers={followers} />
          </div>
          <Suspense fallback={null}>
            <Pagination currentPage={pageNum} totalPages={totalPages} />
          </Suspense>
        </DashCard>

      </main>

      {/* ─── Footer ─────────────────────────────────────────────── */}
      <footer className="max-w-7xl mx-auto px-6 py-6 mt-4 border-t border-parchment">
        <p className="text-center text-xs text-mahogany/40">
          One Estate Coffee Analytics · Data collected via Instagram Graph API · Built by TronxLabs
        </p>
      </footer>
    </div>
  );
}

/* ── Sub-components ─────────────────────────────────────────────── */

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 pt-2">
      <h2 className="text-sm font-bold text-espresso uppercase tracking-widest">{children}</h2>
      <div className="flex-1 h-px bg-parchment/80" />
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  sub,
  positive,
}: {
  icon: string;
  label: string;
  value: string;
  sub?: string;
  positive?: boolean;
}) {
  return (
    <div className="animate-fade-up bg-gray-100 rounded-2xl shadow-card hover:shadow-card-hover transition-shadow duration-200 p-5 border border-parchment/60">
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs font-semibold text-mahogany/60 uppercase tracking-wider">{label}</p>
        <span className="text-lg select-none">{icon}</span>
      </div>
      <p className="text-3xl font-bold text-espresso tracking-tight">{value}</p>
      {sub && (
        <p
          className={`text-xs mt-1.5 ${
            positive === true
              ? "text-emerald-600"
              : positive === false
              ? "text-red-500"
              : "text-mahogany/50"
          }`}
        >
          {sub}
        </p>
      )}
    </div>
  );
}

function DashCard({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-gray-100 rounded-2xl shadow-card border border-parchment/60 p-5 animate-fade-up">
      <div className="flex items-baseline gap-2 mb-5">
        <h2 className="text-sm font-bold text-espresso">{title}</h2>
        {subtitle && <span className="text-xs text-mahogany/40">{subtitle}</span>}
      </div>
      {children}
    </div>
  );
}
