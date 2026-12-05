"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function updateProfileAction(payload: {
  name: string;
  role: string;
  bio: string;
  avatar_url?: string;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Unauthorized." };
  }

  const name = payload.name.trim();
  if (!name || name.length < 2) {
    return { error: "Display name must be at least 2 characters." };
  }

  const { error } = await supabase
    .from("profiles")
    .update({
      name,
      role: payload.role.trim() || "Writer",
      bio: payload.bio.trim(),
      ...(payload.avatar_url ? { avatar_url: payload.avatar_url.trim() } : {}),
    })
    .eq("id", user.id);

  if (error) {
    console.error("updateProfileAction error:", error.message);
    return { error: error.message };
  }

  revalidatePath("/dashboard");
  revalidatePath(`/authors/${user.id}`);
  revalidatePath("/");
  return { success: true };
}
