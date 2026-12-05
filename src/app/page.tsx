import FeaturedHero from "@/components/FeaturedHero";
import PostCard from "@/components/PostCard";
import SideMenu from "@/components/SideMenu";
import Pagination from "@/components/Pagination";
import {
  getCategories,
  getPopularPosts,
  getPublishedPosts,
} from "@/lib/queries/posts";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; q?: string }>;
}) {
  const resolved = await searchParams;
  const page = Math.max(1, Number.parseInt(resolved.page || "1", 10) || 1);
  const query = resolved.q?.trim() || "";

  const [{ posts, totalPages, totalCount }, popularPosts, categories] =
    await Promise.all([
      getPublishedPosts({ page, pageSize: 8, query }),
      getPopularPosts(5),
      getCategories(),
    ]);

  const showHero = page === 1 && !query && posts.length > 0;
  const featured = showHero ? posts[0] : undefined;
  const feedPosts = showHero ? posts.slice(1) : posts;

  return (
    <div className="pb-12">
      {!query && <FeaturedHero featured={featured} categories={categories} />}

      {query && (
        <div className="border-b border-zinc-200/80 py-8 dark:border-zinc-800/80">
          <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
            Search results
          </p>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-4">
            <h1 className="font-serif text-3xl font-bold text-zinc-900 dark:text-zinc-50">
              “{query}”{" "}
              <span className="font-sans text-base font-normal text-zinc-500">
                ({totalCount} {totalCount === 1 ? "story" : "stories"})
              </span>
            </h1>
            <Link
              href="/"
              className="text-sm font-medium text-accent hover:underline"
            >
              Clear search
            </Link>
          </div>
        </div>
      )}

      <div className="mt-10 grid gap-12 lg:grid-cols-12">
        <section className="lg:col-span-8">
          <div className="mb-4 flex items-center justify-between border-b border-zinc-200/80 pb-3 dark:border-zinc-800/80">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              {query ? "Matching Stories" : "Latest Stories"}
            </h2>
          </div>

          {feedPosts.length === 0 && !featured ? (
            <div className="rounded-2xl border border-dashed border-zinc-200 p-12 text-center dark:border-zinc-800">
              <p className="font-serif text-xl font-semibold text-zinc-800 dark:text-zinc-200">
                No stories found
              </p>
              <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
                {query
                  ? "Try a different keyword or browse by category."
                  : "Be the first to publish a story."}
              </p>
            </div>
          ) : (
            <div>
              {feedPosts.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          )}

          <Pagination
            page={page}
            totalPages={totalPages}
            basePath="/"
            query={query}
          />
        </section>

        <div className="lg:col-span-4">
          <SideMenu popularPosts={popularPosts} categories={categories} />
        </div>
      </div>
    </div>
  );
}
