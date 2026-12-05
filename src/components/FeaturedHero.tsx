import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Clock } from "lucide-react";
import type { PostCategory, PostSummary } from "@/lib/queries/posts";
import { formatDate } from "@/lib/utils/format";

export default function FeaturedHero({
  featured,
  categories,
}: {
  featured?: PostSummary;
  categories: PostCategory[];
}) {
  return (
    <section className="border-b border-zinc-200/80 pb-10 pt-8 dark:border-zinc-800/80">
      <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-accent">
            Editorial Journal
          </p>
          <h1 className="mt-2 font-serif text-4xl font-bold tracking-tight text-zinc-900 sm:text-5xl dark:text-zinc-50">
            Stories, craft, and ideas worth your time.
          </h1>
        </div>
        <Link
          href="/write"
          className="inline-flex w-fit items-center gap-2 rounded-full bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          Start writing
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Category strip */}
      <div className="mb-8 flex flex-wrap gap-2">
        <Link
          href="/"
          className="rounded-full border border-zinc-900 bg-zinc-900 px-3.5 py-1 text-xs font-medium text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900"
        >
          All Stories
        </Link>
        {categories.map((cat) => (
          <Link
            key={cat.slug}
            href={`/tag/${cat.slug}`}
            className="rounded-full border border-zinc-200 bg-white px-3.5 py-1 text-xs font-medium text-zinc-700 transition hover:border-zinc-400 hover:text-zinc-950 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-zinc-600 dark:hover:text-white"
          >
            {cat.title}
          </Link>
        ))}
      </div>

      {featured && (
        <article className="group grid gap-6 overflow-hidden rounded-2xl border border-zinc-200/90 bg-white p-5 shadow-sm transition hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900/60 dark:hover:border-zinc-700 lg:grid-cols-12 lg:items-center lg:p-6">
          <div className="lg:col-span-6">
            <Link
              href={`/posts/${encodeURIComponent(featured.slug)}`}
              className="relative block aspect-[16/10] w-full overflow-hidden rounded-xl bg-zinc-100 dark:bg-zinc-800"
            >
              <Image
                src={featured.cover_image || "/blog_banner.png"}
                alt={featured.title}
                fill
                priority
                className="object-cover transition duration-500 group-hover:scale-[1.02]"
              />
            </Link>
          </div>
          <div className="flex flex-col justify-between gap-4 lg:col-span-6 lg:pl-4">
            <div className="flex items-center gap-3 text-xs">
              {featured.category && (
                <Link
                  href={`/tag/${featured.category.slug}`}
                  className="rounded-full bg-emerald-50 px-3 py-1 font-medium text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300"
                >
                  {featured.category.title}
                </Link>
              )}
              <span className="inline-flex items-center gap-1 text-zinc-500 dark:text-zinc-400">
                <Clock className="h-3.5 w-3.5" />
                {featured.reading_time} min read
              </span>
            </div>

            <Link href={`/posts/${encodeURIComponent(featured.slug)}`}>
              <h2 className="font-serif text-2xl font-bold leading-snug text-zinc-900 transition group-hover:text-accent sm:text-3xl dark:text-zinc-50">
                {featured.title}
              </h2>
              <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-zinc-600 sm:text-base dark:text-zinc-300">
                {featured.excerpt}
              </p>
            </Link>

            <div className="flex items-center justify-between pt-2">
              {featured.author && (
                <Link
                  href={`/authors/${featured.author.id}`}
                  className="flex items-center gap-2.5"
                >
                  <Image
                    src={
                      featured.author.avatar_url ||
                      `https://api.dicebear.com/9.x/notionists-neutral/png?seed=${featured.author.id}`
                    }
                    alt={featured.author.name}
                    width={36}
                    height={36}
                    className="h-9 w-9 rounded-full object-cover"
                  />
                  <div>
                    <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                      {featured.author.name}
                    </p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      {formatDate(featured.published_at || featured.created_at)}
                    </p>
                  </div>
                </Link>
              )}

              <Link
                href={`/posts/${encodeURIComponent(featured.slug)}`}
                className="text-sm font-medium text-accent hover:underline"
              >
                Read story →
              </Link>
            </div>
          </div>
        </article>
      )}
    </section>
  );
}
