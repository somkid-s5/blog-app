import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCategories } from "@/lib/queries/posts";
import PostForm from "@/components/PostForm";

export const dynamic = "force-dynamic";

export default async function WritePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/sign-in?next=/write");
  }

  const categories = await getCategories();

  return (
    <div className="py-10">
      <div className="mx-auto mb-8 max-w-4xl">
        <p className="text-xs font-semibold uppercase tracking-widest text-accent">
          New Story
        </p>
        <h1 className="mt-1 font-serif text-3xl font-bold text-zinc-900 dark:text-zinc-50">
          Write something memorable
        </h1>
      </div>
      <PostForm userId={user.id} categories={categories} />
    </div>
  );
}
