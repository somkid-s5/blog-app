import Link from "next/link";
import { TrendingUp, Eye } from "lucide-react";
import type { PostCategory, PostSummary } from "@/lib/queries/posts";
import { formatDate } from "@/lib/utils/format";

export default function SideMenu({
  popularPosts,
  categories,
}: {
  popularPosts: PostSummary[];
  categories: PostCategory[];
}) {
  return (
    <aside className="space-y-10 lg:sticky lg:top-24 lg:self-start">
      <div>
        <div className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
          <TrendingUp className="h-4 w-4 text-accent" />
          <span>Most Popular</span>
        </div>

        <div className="space-y-5">
          {popularPosts.map((post, idx) => (
            <div key={post.id} className="flex gap-3.5">
              <span className="font-serif text-2xl font-bold leading-none text-zinc-300 dark:text-zinc-700">
                0{idx + 1}
              </span>
              <div className="min-w-0 flex-1">
                <div className="mb-1 flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                  {post.category && (
                    <Link
                      href={`/tag/${post.category.slug}`}
                      className="font-medium text-zinc-700 hover:underline dark:text-zinc-300"
                    >
                      {post.category.title}
                    </Link>
                  )}
                  <span>·</span>
                  <span className="inline-flex items-center gap-1">
                    <Eye className="h-3 w-3" />
                    {post.views}
                  </span>
                </div>
                <Link
                  href={`/posts/${encodeURIComponent(post.slug)}`}
                  className="line-clamp-2 font-serif text-base font-semibold leading-snug text-zinc-900 hover:text-accent dark:text-zinc-100"
                >
                  {post.title}
                </Link>
                <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                  {post.author?.name} · {formatDate(post.published_at || post.created_at)}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-zinc-200/80 pt-8 dark:border-zinc-800/80">
        <h2 className="mb-4 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
          Discover Topics
        </h2>
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <Link
              key={cat.slug}
              href={`/tag/${cat.slug}`}
              className="rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 transition hover:border-zinc-400 hover:text-zinc-950 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-zinc-600 dark:hover:text-white"
            >
              {cat.title}
            </Link>
          ))}
        </div>
      </div>
    </aside>
  );
}
