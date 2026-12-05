import Link from "next/link";
import PostCard from "@/components/PostCard";
import Pagination from "@/components/Pagination";
import {
  getCategories,
  getCategoryBySlug,
  getPublishedPosts,
} from "@/lib/queries/posts";

export const dynamic = "force-dynamic";

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const { slug } = await params;
  const resolvedSearch = await searchParams;
  const page = Math.max(
    1,
    Number.parseInt(resolvedSearch.page || "1", 10) || 1
  );

  const [category, categories, { posts, totalPages, totalCount }] =
    await Promise.all([
      getCategoryBySlug(slug),
      getCategories(),
      getPublishedPosts({ page, pageSize: 8, category: slug }),
    ]);

  return (
    <div className="py-10">
      <header className="border-b border-zinc-200/80 pb-8 dark:border-zinc-800/80">
        <p className="text-xs font-semibold uppercase tracking-widest text-accent">
          Topic
        </p>
        <h1 className="mt-2 font-serif text-4xl font-bold text-zinc-900 dark:text-zinc-50">
          {category?.title ?? slug}
        </h1>
        {category?.description && (
          <p className="mt-2 max-w-2xl text-base text-zinc-600 dark:text-zinc-400">
            {category.description}
          </p>
        )}
        <p className="mt-3 text-xs text-zinc-500">
          {totalCount} {totalCount === 1 ? "story" : "stories"}
        </p>

        <div className="mt-6 flex flex-wrap gap-2">
          <Link
            href="/"
            className="rounded-full border border-zinc-200 bg-white px-3.5 py-1 text-xs font-medium text-zinc-700 hover:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
          >
            All Stories
          </Link>
          {categories.map((cat) => (
            <Link
              key={cat.slug}
              href={`/tag/${cat.slug}`}
              className={`rounded-full border px-3.5 py-1 text-xs font-medium transition ${
                cat.slug === slug
                  ? "border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900"
                  : "border-zinc-200 bg-white text-zinc-700 hover:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
              }`}
            >
              {cat.title}
            </Link>
          ))}
        </div>
      </header>

      <section className="mt-8 max-w-4xl">
        {posts.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-zinc-200 p-12 text-center dark:border-zinc-800">
            <p className="font-serif text-xl font-semibold text-zinc-800 dark:text-zinc-200">
              No stories in this topic yet
            </p>
            <Link
              href="/write"
              className="mt-4 inline-block rounded-full bg-zinc-900 px-5 py-2 text-sm font-medium text-white dark:bg-zinc-100 dark:text-zinc-900"
            >
              Write the first one
            </Link>
          </div>
        ) : (
          posts.map((post) => <PostCard key={post.id} post={post} />)
        )}

        <Pagination
          page={page}
          totalPages={totalPages}
          basePath={`/tag/${slug}`}
        />
      </section>
    </div>
  );
}
