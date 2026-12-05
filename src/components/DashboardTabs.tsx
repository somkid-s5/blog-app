"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Bookmark,
  Eye,
  FileText,
  Pencil,
  Plus,
  Settings,
  Trash2,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import type { PostSummary } from "@/lib/queries/posts";
import { formatDate } from "@/lib/utils/format";
import { deletePostAction } from "@/app/actions/posts";
import { updateProfileAction } from "@/app/actions/profile";

interface DashboardTabsProps {
  profile: {
    id: string;
    name: string;
    bio: string;
    role: string;
    avatar_url: string;
  };
  publishedPosts: PostSummary[];
  draftPosts: PostSummary[];
  bookmarkedPosts: PostSummary[];
}

type TabKey = "published" | "drafts" | "bookmarks" | "profile";

export default function DashboardTabs({
  profile,
  publishedPosts,
  draftPosts,
  bookmarkedPosts,
}: DashboardTabsProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabKey>("published");
  const [isPending, startTransition] = useTransition();

  const [name, setName] = useState(profile.name);
  const [role, setRole] = useState(profile.role);
  const [bio, setBio] = useState(profile.bio);
  const [avatarUrl, setAvatarUrl] = useState(profile.avatar_url);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  const handleDeletePost = (postId: string) => {
    if (!confirm("Delete this story permanently?")) return;
    startTransition(async () => {
      const res = await deletePostAction(postId);
      if (res.error) {
        toast.error(res.error);
      } else {
        toast.success("Story deleted");
        router.refresh();
      }
    });
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) {
      toast.error("Avatar must be 3MB or smaller.");
      return;
    }

    setUploadingAvatar(true);
    const toastId = toast.loading("Uploading avatar...");
    try {
      const supabase = createClient();
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
      const filePath = `${profile.id}/avatar-${Date.now()}-${safeName}`;
      const { error } = await supabase.storage
        .from("blog-media")
        .upload(filePath, file, { upsert: true });
      if (error) throw error;

      const {
        data: { publicUrl },
      } = supabase.storage.from("blog-media").getPublicUrl(filePath);

      setAvatarUrl(publicUrl);
      toast.success("Avatar uploaded — click Save Profile to apply", {
        id: toastId,
      });
    } catch (err) {
      console.error(err);
      toast.error("Failed to upload avatar", { id: toastId });
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const res = await updateProfileAction({
        name,
        role,
        bio,
        avatar_url: avatarUrl,
      });
      if (res.error) {
        toast.error(res.error);
      } else {
        toast.success("Profile updated");
        router.refresh();
      }
    });
  };

  const renderPostList = (items: PostSummary[], emptyText: string, allowEdit: boolean) => {
    if (items.length === 0) {
      return (
        <div className="rounded-2xl border border-dashed border-zinc-200 p-10 text-center dark:border-zinc-800">
          <p className="text-sm text-zinc-500 dark:text-zinc-400">{emptyText}</p>
          <Link
            href="/write"
            className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-zinc-900 px-4 py-2 text-xs font-medium text-white dark:bg-zinc-100 dark:text-zinc-900"
          >
            <Plus className="h-3.5 w-3.5" />
            Write a Story
          </Link>
        </div>
      );
    }

    return (
      <div className="divide-y divide-zinc-200/80 rounded-2xl border border-zinc-200/90 bg-white dark:divide-zinc-800/80 dark:border-zinc-800 dark:bg-zinc-900/50">
        {items.map((post) => (
          <div
            key={post.id}
            className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
          >
            <div className="min-w-0 flex-1">
              <div className="mb-1 flex flex-wrap items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                <span
                  className={`rounded-full px-2.5 py-0.5 font-medium ${
                    post.status === "published"
                      ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300"
                      : "bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300"
                  }`}
                >
                  {post.status === "published" ? "Published" : "Draft"}
                </span>
                {post.category && <span>{post.category.title}</span>}
                <span>·</span>
                <span>{formatDate(post.published_at || post.created_at)}</span>
                <span className="inline-flex items-center gap-1">
                  · <Eye className="h-3 w-3" /> {post.views}
                </span>
              </div>
              <Link
                href={
                  post.status === "published"
                    ? `/posts/${encodeURIComponent(post.slug)}`
                    : `/edit/${encodeURIComponent(post.slug)}`
                }
                className="block truncate font-serif text-lg font-bold text-zinc-900 hover:text-accent dark:text-zinc-100"
              >
                {post.title}
              </Link>
            </div>

            {allowEdit && (
              <div className="flex items-center gap-2">
                <Link
                  href={`/edit/${encodeURIComponent(post.slug)}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 px-3.5 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit
                </Link>
                <button
                  type="button"
                  onClick={() => handleDeletePost(post.id)}
                  disabled={isPending}
                  className="inline-flex items-center gap-1.5 rounded-full border border-red-200 px-3.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 dark:border-red-900/60 dark:text-red-400 dark:hover:bg-red-950/30"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    );
  };

  const tabClass = (key: TabKey) =>
    `inline-flex items-center gap-2 border-b-2 pb-3 text-sm font-medium transition ${
      activeTab === key
        ? "border-zinc-900 text-zinc-900 dark:border-zinc-100 dark:text-zinc-100"
        : "border-transparent text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
    }`;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center gap-6 border-b border-zinc-200 dark:border-zinc-800">
        <button
          type="button"
          onClick={() => setActiveTab("published")}
          className={tabClass("published")}
        >
          <FileText className="h-4 w-4" />
          Published ({publishedPosts.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("drafts")}
          className={tabClass("drafts")}
        >
          <Pencil className="h-4 w-4" />
          Drafts ({draftPosts.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("bookmarks")}
          className={tabClass("bookmarks")}
        >
          <Bookmark className="h-4 w-4" />
          Bookmarks ({bookmarkedPosts.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("profile")}
          className={tabClass("profile")}
        >
          <Settings className="h-4 w-4" />
          Profile Settings
        </button>
      </div>

      {activeTab === "published" &&
        renderPostList(publishedPosts, "You haven't published any stories yet.", true)}

      {activeTab === "drafts" &&
        renderPostList(draftPosts, "You have no saved drafts.", true)}

      {activeTab === "bookmarks" &&
        renderPostList(
          bookmarkedPosts,
          "Stories you bookmark will appear here.",
          false
        )}

      {activeTab === "profile" && (
        <form
          onSubmit={handleSaveProfile}
          className="max-w-xl space-y-5 rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900/50"
        >
          <div className="flex items-center gap-4">
            <Image
              src={
                avatarUrl ||
                `https://api.dicebear.com/9.x/notionists-neutral/png?seed=${profile.id}`
              }
              alt={name}
              width={64}
              height={64}
              className="h-16 w-16 rounded-full object-cover"
            />
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-zinc-300 px-4 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800">
              <Upload className="h-3.5 w-3.5" />
              {uploadingAvatar ? "Uploading..." : "Change Avatar"}
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                hidden
                disabled={uploadingAvatar}
                onChange={handleAvatarUpload}
              />
            </label>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-500">
              Display Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-zinc-200 bg-transparent px-4 py-2.5 text-sm focus:border-zinc-400 focus:outline-none dark:border-zinc-800"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-500">
              Role / Headline
            </label>
            <input
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="e.g. Product Designer & Writer"
              className="w-full rounded-xl border border-zinc-200 bg-transparent px-4 py-2.5 text-sm focus:border-zinc-400 focus:outline-none dark:border-zinc-800"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-500">
              Bio
            </label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="A short bio about what you write..."
              className="w-full rounded-xl border border-zinc-200 bg-transparent px-4 py-2.5 text-sm focus:border-zinc-400 focus:outline-none dark:border-zinc-800"
            />
          </div>

          <button
            type="submit"
            disabled={isPending || uploadingAvatar}
            className="rounded-full bg-accent px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-accent-hover disabled:opacity-50"
          >
            {isPending ? "Saving..." : "Save Profile"}
          </button>
        </form>
      )}
    </div>
  );
}
