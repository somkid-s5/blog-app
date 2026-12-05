"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { MessageCircle, Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { PostComment } from "@/lib/queries/posts";
import { formatDate } from "@/lib/utils/format";
import { addCommentAction, deleteCommentAction } from "@/app/actions/comments";

export default function CommentSection({
  postId,
  postSlug,
  comments,
  currentUserId,
}: {
  postId: string;
  postSlug: string;
  comments: PostComment[];
  currentUserId?: string;
}) {
  const router = useRouter();
  const [content, setContent] = useState("");
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;

    startTransition(async () => {
      const res = await addCommentAction(postId, postSlug, content);
      if (res.error) {
        toast.error(res.error);
      } else {
        setContent("");
        toast.success("Comment posted");
        router.refresh();
      }
    });
  };

  const handleDelete = (commentId: string) => {
    startTransition(async () => {
      const res = await deleteCommentAction(commentId, postSlug);
      if (res.error) {
        toast.error(res.error);
      } else {
        toast.success("Comment deleted");
        router.refresh();
      }
    });
  };

  return (
    <section className="mt-14 border-t border-zinc-200 pt-10 dark:border-zinc-800">
      <div className="mb-6 flex items-center gap-2">
        <MessageCircle className="h-5 w-5 text-zinc-700 dark:text-zinc-300" />
        <h2 className="font-serif text-2xl font-bold text-zinc-900 dark:text-zinc-100">
          Responses ({comments.length})
        </h2>
      </div>

      {currentUserId ? (
        <form onSubmit={handleSubmit} className="mb-8 space-y-3">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={3}
            placeholder="Share your thoughts on this story..."
            className="w-full rounded-xl border border-zinc-200 bg-white p-4 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-zinc-600"
          />
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isPending || !content.trim()}
              className="rounded-full bg-accent px-5 py-2 text-sm font-medium text-white transition hover:bg-accent-hover disabled:opacity-50"
            >
              {isPending ? "Posting..." : "Respond"}
            </button>
          </div>
        </form>
      ) : (
        <div className="mb-8 rounded-xl border border-zinc-200 bg-zinc-50 p-5 text-sm text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900/50 dark:text-zinc-400">
          <Link
            href={`/auth/sign-in?next=/posts/${encodeURIComponent(postSlug)}`}
            className="font-semibold text-accent hover:underline"
          >
            Sign in
          </Link>{" "}
          to join the conversation and leave a response.
        </div>
      )}

      {comments.length === 0 ? (
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          No responses yet. Be the first to share your perspective.
        </p>
      ) : (
        <div className="space-y-5">
          {comments.map((comment) => (
            <div
              key={comment.id}
              className="rounded-xl border border-zinc-200/80 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/50"
            >
              <div className="mb-2 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <Image
                    src={
                      comment.author?.avatar_url ||
                      `https://api.dicebear.com/9.x/notionists-neutral/png?seed=${comment.author_id}`
                    }
                    alt={comment.author?.name || "Reader"}
                    width={28}
                    height={28}
                    className="h-7 w-7 rounded-full object-cover"
                  />
                  <div>
                    <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                      {comment.author?.name || "Reader"}
                    </p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      {formatDate(comment.created_at)}
                    </p>
                  </div>
                </div>
                {currentUserId === comment.author_id && (
                  <button
                    type="button"
                    onClick={() => handleDelete(comment.id)}
                    disabled={isPending}
                    aria-label="Delete comment"
                    className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/30 dark:hover:text-red-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
                {comment.content}
              </p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
