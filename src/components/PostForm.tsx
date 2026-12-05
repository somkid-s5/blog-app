"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ImagePlus, Save, Send, X } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import type { PostCategory } from "@/lib/queries/posts";
import { createPostAction, updatePostAction } from "@/app/actions/posts";
import TiptapEditor from "./TiptapEditor";

interface PostFormProps {
  userId: string;
  categories: PostCategory[];
  initialData?: {
    id: string;
    slug: string;
    title: string;
    excerpt: string;
    content: string;
    cover_image: string;
    category_slug: string;
    status: "draft" | "published";
  };
}

export default function PostForm({
  userId,
  categories,
  initialData,
}: PostFormProps) {
  const router = useRouter();
  const isEditing = Boolean(initialData?.id);

  const [title, setTitle] = useState(initialData?.title ?? "");
  const [excerpt, setExcerpt] = useState(initialData?.excerpt ?? "");
  const [content, setContent] = useState(initialData?.content ?? "");
  const [coverImage, setCoverImage] = useState(
    initialData?.cover_image || "/blog_banner.png"
  );
  const [categorySlug, setCategorySlug] = useState(
    initialData?.category_slug || categories[0]?.slug || "tech"
  );
  const [uploadingCover, setUploadingCover] = useState(false);
  const [isPending, startTransition] = useTransition();

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Cover image must be 5MB or smaller.");
      return;
    }

    setUploadingCover(true);
    const toastId = toast.loading("Uploading cover image...");
    try {
      const supabase = createClient();
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
      const filePath = `${userId}/cover-${Date.now()}-${safeName}`;

      const { error } = await supabase.storage
        .from("blog-media")
        .upload(filePath, file, { upsert: false });

      if (error) throw error;

      const {
        data: { publicUrl },
      } = supabase.storage.from("blog-media").getPublicUrl(filePath);

      setCoverImage(publicUrl);
      toast.success("Cover image uploaded", { id: toastId });
    } catch (err) {
      console.error(err);
      toast.error("Failed to upload cover image", { id: toastId });
    } finally {
      setUploadingCover(false);
    }
  };

  const handleSubmit = (status: "draft" | "published") => {
    if (!title.trim()) {
      toast.error("Please enter a story title.");
      return;
    }
    if (!categorySlug) {
      toast.error("Please select a category.");
      return;
    }
    if (!content.replace(/<[^>]+>/g, "").trim()) {
      toast.error("Please write your story content.");
      return;
    }

    startTransition(async () => {
      const payload = {
        title,
        excerpt,
        content,
        cover_image: coverImage,
        category_slug: categorySlug,
        status,
      };

      const res =
        isEditing && initialData
          ? await updatePostAction(initialData.id, payload)
          : await createPostAction(payload);

      if (res.error) {
        toast.error(res.error);
        return;
      }

      toast.success(
        status === "published"
          ? isEditing
            ? "Story updated!"
            : "Story published!"
          : "Saved as draft"
      );

      if (status === "published" && res.slug) {
        router.push(`/posts/${encodeURIComponent(res.slug)}`);
      } else {
        router.push("/dashboard");
      }
      router.refresh();
    });
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Cover image */}
      <div className="relative aspect-[16/7] w-full overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900">
        <Image
          src={coverImage || "/blog_banner.png"}
          alt="Cover preview"
          fill
          className="object-cover"
        />
        <div className="absolute inset-0 flex items-end justify-between bg-gradient-to-t from-black/50 via-transparent to-transparent p-4">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-white/90 px-4 py-2 text-xs font-semibold text-zinc-900 shadow backdrop-blur transition hover:bg-white">
            <ImagePlus className="h-4 w-4" />
            <span>{uploadingCover ? "Uploading..." : "Change Cover"}</span>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              hidden
              disabled={uploadingCover}
              onChange={handleCoverUpload}
            />
          </label>
          {coverImage !== "/blog_banner.png" && (
            <button
              type="button"
              onClick={() => setCoverImage("/blog_banner.png")}
              className="inline-flex items-center gap-1 rounded-full bg-black/60 px-3 py-1.5 text-xs font-medium text-white backdrop-blur hover:bg-black/80"
            >
              <X className="h-3.5 w-3.5" />
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Title + Category */}
      <div className="grid gap-4 sm:grid-cols-12">
        <div className="sm:col-span-8">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Story title..."
            className="w-full border-b border-zinc-200 bg-transparent pb-2 font-serif text-3xl font-bold text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:outline-none sm:text-4xl dark:border-zinc-800 dark:text-zinc-50 dark:focus:border-zinc-400"
          />
        </div>
        <div className="sm:col-span-4">
          <select
            value={categorySlug}
            onChange={(e) => setCategorySlug(e.target.value)}
            aria-label="Category"
            className="h-12 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm font-medium text-zinc-800 focus:border-zinc-400 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
          >
            {categories.map((cat) => (
              <option key={cat.slug} value={cat.slug}>
                {cat.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Excerpt */}
      <div>
        <input
          type="text"
          value={excerpt}
          onChange={(e) => setExcerpt(e.target.value)}
          placeholder="Optional short subtitle or excerpt (auto-generated if left blank)..."
          className="w-full rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm text-zinc-800 placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
        />
      </div>

      {/* Rich text editor */}
      <TiptapEditor value={content} onChange={setContent} userId={userId} />

      {/* Action bar */}
      <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
        <button
          type="button"
          onClick={() => handleSubmit("draft")}
          disabled={isPending || uploadingCover}
          className="inline-flex items-center gap-2 rounded-full border border-zinc-300 px-5 py-2.5 text-sm font-medium text-zinc-700 transition hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
        >
          <Save className="h-4 w-4" />
          Save as Draft
        </button>
        <button
          type="button"
          onClick={() => handleSubmit("published")}
          disabled={isPending || uploadingCover}
          className="inline-flex items-center gap-2 rounded-full bg-accent px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-accent-hover disabled:opacity-50"
        >
          <Send className="h-4 w-4" />
          {isPending
            ? "Saving..."
            : isEditing
            ? "Update & Publish"
            : "Publish Story"}
        </button>
      </div>
    </div>
  );
}
