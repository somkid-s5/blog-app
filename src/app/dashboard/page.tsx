import Link from "next/link";
import { redirect } from "next/navigation";
import { PenSquare } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getAuthorDashboardData } from "@/lib/queries/posts";
import DashboardTabs from "@/components/DashboardTabs";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/sign-in?next=/dashboard");
  }

  const { profile, publishedPosts, draftPosts, bookmarkedPosts } =
    await getAuthorDashboardData(user.id);

  const safeProfile = profile ?? {
    id: user.id,
    name: user.email?.split("@")[0] || "Writer",
    bio: "",
    role: "Writer",
    avatar_url: "",
  };

  return (
    <div className="py-10">
      <header className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-accent">
            Author Studio
          </p>
          <h1 className="mt-1 font-serif text-3xl font-bold text-zinc-900 sm:text-4xl dark:text-zinc-50">
            Welcome back, {safeProfile.name}
          </h1>
        </div>
        <Link
          href="/write"
          className="inline-flex w-fit items-center gap-2 rounded-full bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          <PenSquare className="h-4 w-4" />
          New Story
        </Link>
      </header>

      <DashboardTabs
        profile={safeProfile}
        publishedPosts={publishedPosts}
        draftPosts={draftPosts}
        bookmarkedPosts={bookmarkedPosts}
      />
    </div>
  );
}
