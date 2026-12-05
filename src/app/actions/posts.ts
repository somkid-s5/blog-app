"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { generateSlug, withUniqueSuffix } from "@/lib/utils/slug";
import { calculateReadingTime, extractExcerpt } from "@/lib/utils/reading-time";
import { sanitizeHtml } from "@/lib/utils/sanitize";

export interface PostPayload {
  title: string;
  excerpt?: string;
  content: string;
  cover_image?: string;
  category_slug: string;
  status: "draft" | "published";
}

export async function createPostAction(payload: PostPayload) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Please sign in to publish a story." };
  }

  const title = payload.title.trim();
  const cleanContent = sanitizeHtml(payload.content || "");
  const categorySlug = payload.category_slug.trim();

  if (!title || title.length < 3) {
    return { error: "Title must be at least 3 characters." };
  }
  if (!categorySlug) {
    return { error: "Please select a category." };
  }
  if (!cleanContent || cleanContent.replace(/<[^>]+>/g, "").trim().length < 5) {
    return { error: "Please write some content before saving." };
  }

  let slug = generateSlug(title);
  const { data: existing } = await supabase
    .from("posts")
    .select("id")
    .eq("slug", slug)
    .maybeSingle();

  if (existing) {
    slug = withUniqueSuffix(slug);
  }

  const excerpt = payload.excerpt?.trim() || extractExcerpt(cleanContent);
  const readingTime = calculateReadingTime(cleanContent);

  const { data, error } = await supabase
    .from("posts")
    .insert({
      slug,
      title,
      excerpt,
      content: cleanContent,
      cover_image: payload.cover_image?.trim() || "",
      category_slug: categorySlug,
      status: payload.status,
      reading_time: readingTime,
      author_id: user.id,
      published_at: payload.status === "published" ? new Date().toISOString() : null,
    })
    .select("slug, status")
    .single();

  if (error) {
    console.error("createPostAction error:", error.message);
    return { error: error.message };
  }

  revalidatePath("/");
  revalidatePath("/dashboard");
  revalidatePath(`/tag/${categorySlug}`);

  return { slug: data.slug, status: data.status };
}

export async function updatePostAction(postId: string, payload: PostPayload) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Unauthorized." };
  }

  const { data: existingPost } = await supabase
    .from("posts")
    .select("id, slug, author_id, published_at, category_slug")
    .eq("id", postId)
    .maybeSingle();

  if (!existingPost || existingPost.author_id !== user.id) {
    return { error: "You do not have permission to edit this story." };
  }

  const title = payload.title.trim();
  const cleanContent = sanitizeHtml(payload.content || "");
  const categorySlug = payload.category_slug.trim();

  if (!title || title.length < 3) {
    return { error: "Title must be at least 3 characters." };
  }
  if (!categorySlug) {
    return { error: "Please select a category." };
  }

  const excerpt = payload.excerpt?.trim() || extractExcerpt(cleanContent);
  const readingTime = calculateReadingTime(cleanContent);

  const { data, error } = await supabase
    .from("posts")
    .update({
      title,
      excerpt,
      content: cleanContent,
      cover_image: payload.cover_image?.trim() || "",
      category_slug: categorySlug,
      status: payload.status,
      reading_time: readingTime,
      published_at:
        payload.status === "published"
          ? existingPost.published_at || new Date().toISOString()
          : existingPost.published_at,
    })
    .eq("id", postId)
    .eq("author_id", user.id)
    .select("slug, status")
    .single();

  if (error) {
    console.error("updatePostAction error:", error.message);
    return { error: error.message };
  }

  revalidatePath("/");
  revalidatePath("/dashboard");
  revalidatePath(`/posts/${encodeURIComponent(data.slug)}`);
  revalidatePath(`/tag/${existingPost.category_slug}`);
  revalidatePath(`/tag/${categorySlug}`);

  return { slug: data.slug, status: data.status };
}

export async function deletePostAction(postId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Unauthorized." };
  }

  const { error } = await supabase
    .from("posts")
    .delete()
    .eq("id", postId)
    .eq("author_id", user.id);

  if (error) {
    console.error("deletePostAction error:", error.message);
    return { error: error.message };
  }

  revalidatePath("/");
  revalidatePath("/dashboard");
  return { success: true };
}
