import Link from "next/link";
import Image from "next/image";
import { Eye, Heart, MessageCircle } from "lucide-react";
import type { PostSummary } from "@/lib/queries/posts";
import { formatDate } from "@/lib/utils/format";

export default function PostCard({ post }: { post: PostSummary }) {
  return (
    <article className="group flex flex-col justify-between gap-5 border-b border-zinc-200/80 py-7 first:pt-2 last:border-b-0 dark:border-zinc-800/80 sm:flex-row sm:items-center">
      <div className="flex flex-1 flex-col gap-2.5">
        <div className="flex flex-wrap items-center gap-2.5 text-xs text-zinc-500 dark:text-zinc-400">
          {post.author && (
            <Link
              href={`/authors/${post.author.id}`}
              className="flex items-center gap-2 font-medium text-zinc-800 hover:underline dark:text-zinc-200"
            >
              <Image
                src={
                  post.author.avatar_url ||
                  `https://api.dicebear.com/9.x/notionists-neutral/png?seed=${post.author.id}`
                }
                alt={post.author.name}
                width={20}
                height={20}
                className="h-5 w-5 rounded-full object-cover"
              />
              <span>{post.author.name}</span>
            </Link>
          )}
          <span>·</span>
          <time dateTime={post.published_at || post.created_at}>
            {formatDate(post.published_at || post.created_at)}
          </time>
          {post.category && (
            <>
              <span>·</span>
              <Link
                href={`/tag/${post.category.slug}`}
                className="rounded-full bg-zinc-100 px-2.5 py-0.5 font-medium text-zinc-700 transition hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
              >
                {post.category.title}
              </Link>
            </>
          )}
        </div>

        <Link
          href={`/posts/${encodeURIComponent(post.slug)}`}
          className="block"
        >
          <h3 className="font-serif text-xl font-bold leading-snug text-zinc-900 transition group-hover:text-accent sm:text-2xl dark:text-zinc-50">
            {post.title}
          </h3>
          {post.excerpt && (
            <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              {post.excerpt}
            </p>
          )}
        </Link>

        <div className="mt-1 flex items-center gap-4 text-xs text-zinc-500 dark:text-zinc-400">
          <span>{post.reading_time} min read</span>
          <span className="inline-flex items-center gap-1">
            <Eye className="h-3.5 w-3.5" />
            {post.views}
          </span>
          <span className="inline-flex items-center gap-1">
            <Heart className="h-3.5 w-3.5" />
            {post.likesCount}
          </span>
          <span className="inline-flex items-center gap-1">
            <MessageCircle className="h-3.5 w-3.5" />
            {post.commentsCount}
          </span>
        </div>
      </div>

      {post.cover_image && (
        <Link
          href={`/posts/${encodeURIComponent(post.slug)}`}
          className="relative aspect-[16/10] w-full shrink-0 overflow-hidden rounded-xl bg-zinc-100 dark:bg-zinc-800 sm:h-32 sm:w-48"
        >
          <Image
            src={post.cover_image}
            alt={post.title}
            fill
            className="object-cover transition duration-300 group-hover:scale-105"
          />
        </Link>
      )}
    </article>
  );
}
