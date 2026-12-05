"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function addCommentAction(
  postId: string,
  postSlug: string,
  content: string
) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Please sign in to leave a comment." };
  }

  const trimmed = content.trim();
  if (!trimmed) {
    return { error: "Comment cannot be empty." };
  }

  const { error } = await supabase.from("comments").insert({
    post_id: postId,
    author_id: user.id,
    content: trimmed,
  });

  if (error) {
    console.error("addCommentAction error:", error.message);
    return { error: error.message };
  }

  revalidatePath(`/posts/${encodeURIComponent(postSlug)}`);
  return { success: true };
}

export async function deleteCommentAction(commentId: string, postSlug: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Unauthorized." };
  }

  const { error } = await supabase
    .from("comments")
    .delete()
    .eq("id", commentId)
    .eq("author_id", user.id);

  if (error) {
    console.error("deleteCommentAction error:", error.message);
    return { error: error.message };
  }

  revalidatePath(`/posts/${encodeURIComponent(postSlug)}`);
  return { success: true };
}
