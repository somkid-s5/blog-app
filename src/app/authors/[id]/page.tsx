import Image from "next/image";
import { notFound } from "next/navigation";
import { getPublicAuthorProfile } from "@/lib/queries/posts";
import PostCard from "@/components/PostCard";

export const dynamic = "force-dynamic";

export default async function AuthorProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const data = await getPublicAuthorProfile(id);

  if (!data) {
    notFound();
  }

  const { profile, posts } = data;

  return (
    <div className="py-10">
      <header className="flex flex-col items-start gap-5 border-b border-zinc-200/80 pb-8 sm:flex-row sm:items-center dark:border-zinc-800/80">
        <Image
          src={
            profile.avatar_url ||
            `https://api.dicebear.com/9.x/notionists-neutral/png?seed=${profile.id}`
          }
          alt={profile.name}
          width={88}
          height={88}
          className="h-20 w-20 rounded-full object-cover"
        />
        <div>
          <h1 className="font-serif text-3xl font-bold text-zinc-900 dark:text-zinc-50">
            {profile.name}
          </h1>
          <p className="mt-1 text-sm font-medium text-accent">{profile.role}</p>
          {profile.bio && (
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              {profile.bio}
            </p>
          )}
        </div>
      </header>

      <section className="mt-8 max-w-4xl">
        <h2 className="mb-4 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
          Published Stories ({posts.length})
        </h2>
        {posts.length === 0 ? (
          <p className="text-sm text-zinc-500">
            This author hasn&apos;t published any stories yet.
          </p>
        ) : (
          posts.map((post) => <PostCard key={post.id} post={post} />)
        )}
      </section>
    </div>
  );
}
