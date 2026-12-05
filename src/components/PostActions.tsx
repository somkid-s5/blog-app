"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bookmark, Heart, Pencil, Share2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  toggleBookmarkAction,
  toggleLikeAction,
} from "@/app/actions/interactions";
import { deletePostAction } from "@/app/actions/posts";

interface PostActionsProps {
  postId: string;
  postSlug: string;
  initialLikesCount: number;
  initialIsLiked: boolean;
  initialIsBookmarked: boolean;
  isOwner: boolean;
  isAuthenticated: boolean;
}

export default function PostActions({
  postId,
  postSlug,
  initialLikesCount,
  initialIsLiked,
  initialIsBookmarked,
  isOwner,
  isAuthenticated,
}: PostActionsProps) {
  const router = useRouter();
  const [likesCount, setLikesCount] = useState(initialLikesCount);
  const [isLiked, setIsLiked] = useState(initialIsLiked);
  const [isBookmarked, setIsBookmarked] = useState(initialIsBookmarked);
  const [isPending, startTransition] = useTransition();

  const handleLike = () => {
    if (!isAuthenticated) {
      toast.info("Please sign in to like this story.");
      router.push(`/auth/sign-in?next=/posts/${encodeURIComponent(postSlug)}`);
      return;
    }

    const nextLiked = !isLiked;
    setIsLiked(nextLiked);
    setLikesCount((c) => Math.max(0, c + (nextLiked ? 1 : -1)));

    startTransition(async () => {
      const res = await toggleLikeAction(postId, postSlug);
      if (res.error) {
        setIsLiked(!nextLiked);
        setLikesCount((c) => Math.max(0, c + (nextLiked ? -1 : 1)));
        toast.error(res.error);
      }
    });
  };

  const handleBookmark = () => {
    if (!isAuthenticated) {
      toast.info("Please sign in to bookmark stories.");
      router.push(`/auth/sign-in?next=/posts/${encodeURIComponent(postSlug)}`);
      return;
    }

    const nextBookmarked = !isBookmarked;
    setIsBookmarked(nextBookmarked);

    startTransition(async () => {
      const res = await toggleBookmarkAction(postId, postSlug);
      if (res.error) {
        setIsBookmarked(!nextBookmarked);
        toast.error(res.error);
      } else {
        toast.success(
          nextBookmarked ? "Saved to your bookmarks" : "Removed from bookmarks"
        );
      }
    });
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Story link copied to clipboard");
    } catch {
      toast.error("Could not copy link");
    }
  };

  const handleDelete = () => {
    if (!confirm("Are you sure you want to delete this story? This cannot be undone.")) {
      return;
    }
    startTransition(async () => {
      const res = await deletePostAction(postId);
      if (res.error) {
        toast.error(res.error);
      } else {
        toast.success("Story deleted");
        router.push("/dashboard");
        router.refresh();
      }
    });
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-y border-zinc-200/80 py-3 dark:border-zinc-800/80">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={handleLike}
          disabled={isPending}
          className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-medium transition ${
            isLiked
              ? "border-rose-200 bg-rose-50 text-rose-600 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-400"
              : "border-zinc-200 text-zinc-600 hover:border-zinc-300 hover:text-zinc-900 dark:border-zinc-800 dark:text-zinc-400 dark:hover:border-zinc-700 dark:hover:text-zinc-200"
          }`}
        >
          <Heart className={`h-4 w-4 ${isLiked ? "fill-current" : ""}`} />
          <span>{likesCount}</span>
        </button>

        <button
          type="button"
          onClick={handleBookmark}
          disabled={isPending}
          className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-medium transition ${
            isBookmarked
              ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300"
              : "border-zinc-200 text-zinc-600 hover:border-zinc-300 hover:text-zinc-900 dark:border-zinc-800 dark:text-zinc-400 dark:hover:border-zinc-700 dark:hover:text-zinc-200"
          }`}
        >
          <Bookmark className={`h-4 w-4 ${isBookmarked ? "fill-current" : ""}`} />
          <span>{isBookmarked ? "Saved" : "Save"}</span>
        </button>

        <button
          type="button"
          onClick={handleShare}
          className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 px-3.5 py-1.5 text-sm font-medium text-zinc-600 transition hover:border-zinc-300 hover:text-zinc-900 dark:border-zinc-800 dark:text-zinc-400 dark:hover:border-zinc-700 dark:hover:text-zinc-200"
        >
          <Share2 className="h-4 w-4" />
          <span>Share</span>
        </button>
      </div>

      {isOwner && (
        <div className="flex items-center gap-2">
          <Link
            href={`/edit/${encodeURIComponent(postSlug)}`}
            className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 px-3.5 py-1.5 text-sm font-medium text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            <Pencil className="h-3.5 w-3.5" />
            Edit
          </Link>
          <button
            type="button"
            onClick={handleDelete}
            disabled={isPending}
            className="inline-flex items-center gap-1.5 rounded-full border border-red-200 px-3.5 py-1.5 text-sm font-medium text-red-600 transition hover:bg-red-50 dark:border-red-900/60 dark:text-red-400 dark:hover:bg-red-950/30"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Delete
          </button>
        </div>
      )}
    </div>
  );
}
