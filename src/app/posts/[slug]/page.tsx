import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, Clock, Eye } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getPostBySlug } from "@/lib/queries/posts";
import { formatDate } from "@/lib/utils/format";
import { sanitizeHtml } from "@/lib/utils/sanitize";
import ViewTracker from "@/components/ViewTracker";
import PostActions from "@/components/PostActions";
import CommentSection from "@/components/CommentSection";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) return { title: "Story not found" };

  return {
    title: post.title,
    description: post.excerpt,
  };
}

export default async function SinglePostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const post = await getPostBySlug(slug, user?.id);

  if (!post) {
    notFound();
  }

  const isOwner = user?.id === post.author_id;
  if (post.status === "draft" && !isOwner) {
    notFound();
  }

  const cleanContent = sanitizeHtml(post.content);

  return (
    <article className="mx-auto max-w-3xl py-10">
      {post.status === "published" && <ViewTracker slug={post.slug} />}

      <Link
        href="/"
        className="mb-8 inline-flex items-center gap-1.5 text-sm font-medium text-zinc-500 transition hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to stories
      </Link>

      <header className="space-y-5">
        <div className="flex flex-wrap items-center gap-3 text-xs">
          {post.status === "draft" && (
            <span className="rounded-full bg-amber-100 px-3 py-1 font-semibold text-amber-800 dark:bg-amber-950 dark:text-amber-300">
              Draft Preview
            </span>
          )}
          {post.category && (
            <Link
              href={`/tag/${post.category.slug}`}
              className="rounded-full bg-emerald-50 px-3 py-1 font-medium text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950/50 dark:text-emerald-300"
            >
              {post.category.title}
            </Link>
          )}
          <span className="inline-flex items-center gap-1 text-zinc-500 dark:text-zinc-400">
            <Clock className="h-3.5 w-3.5" />
            {post.reading_time} min read
          </span>
          <span className="inline-flex items-center gap-1 text-zinc-500 dark:text-zinc-400">
            <Eye className="h-3.5 w-3.5" />
            {post.views} views
          </span>
        </div>

        <h1 className="font-serif text-3xl font-bold leading-tight tracking-tight text-zinc-900 sm:text-5xl dark:text-zinc-50">
          {post.title}
        </h1>

        {post.excerpt && (
          <p className="text-lg leading-relaxed text-zinc-600 dark:text-zinc-300">
            {post.excerpt}
          </p>
        )}

        {post.author && (
          <div className="flex items-center gap-3 pt-2">
            <Link href={`/authors/${post.author.id}`}>
              <Image
                src={
                  post.author.avatar_url ||
                  `https://api.dicebear.com/9.x/notionists-neutral/png?seed=${post.author.id}`
                }
                alt={post.author.name}
                width={44}
                height={44}
                className="h-11 w-11 rounded-full object-cover"
              />
            </Link>
            <div>
              <Link
                href={`/authors/${post.author.id}`}
                className="text-sm font-semibold text-zinc-900 hover:underline dark:text-zinc-100"
              >
                {post.author.name}
              </Link>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                {post.author.role} ·{" "}
                {formatDate(post.published_at || post.created_at)}
              </p>
            </div>
          </div>
        )}

        <PostActions
          postId={post.id}
          postSlug={post.slug}
          initialLikesCount={post.likesCount}
          initialIsLiked={post.isLiked}
          initialIsBookmarked={post.isBookmarked}
          isOwner={isOwner}
          isAuthenticated={Boolean(user)}
        />
      </header>

      {post.cover_image && (
        <div className="relative my-8 aspect-[16/9] w-full overflow-hidden rounded-2xl bg-zinc-100 dark:bg-zinc-900">
          <Image
            src={post.cover_image}
            alt={post.title}
            fill
            priority
            className="object-cover"
          />
        </div>
      )}

      <div
        className="prose prose-lg prose-zinc mt-8 max-w-none dark:prose-invert prose-headings:font-serif prose-headings:tracking-tight prose-a:text-accent prose-blockquote:border-l-accent prose-blockquote:font-serif prose-blockquote:italic prose-img:rounded-xl"
        dangerouslySetInnerHTML={{ __html: cleanContent }}
      />

      <CommentSection
        postId={post.id}
        postSlug={post.slug}
        comments={post.comments}
        currentUserId={user?.id}
      />
    </article>
  );
}
