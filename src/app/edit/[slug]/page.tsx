import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCategories, getPostBySlug } from "@/lib/queries/posts";
import PostForm from "@/components/PostForm";

export const dynamic = "force-dynamic";

export default async function EditPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(`/auth/sign-in?next=/edit/${encodeURIComponent(slug)}`);
  }

  const [post, categories] = await Promise.all([
    getPostBySlug(slug, user.id),
    getCategories(),
  ]);

  if (!post) {
    notFound();
  }

  if (post.author_id !== user.id) {
    redirect(`/posts/${encodeURIComponent(post.slug)}`);
  }

  return (
    <div className="py-10">
      <div className="mx-auto mb-8 max-w-4xl">
        <p className="text-xs font-semibold uppercase tracking-widest text-accent">
          Editing Story
        </p>
        <h1 className="mt-1 font-serif text-3xl font-bold text-zinc-900 dark:text-zinc-50">
          {post.title}
        </h1>
      </div>
      <PostForm
        userId={user.id}
        categories={categories}
        initialData={{
          id: post.id,
          slug: post.slug,
          title: post.title,
          excerpt: post.excerpt,
          content: post.content,
          cover_image: post.cover_image,
          category_slug: post.category_slug,
          status: post.status === "draft" ? "draft" : "published",
        }}
      />
    </div>
  );
}
