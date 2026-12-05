import { createClient } from "@/lib/supabase/server";

export interface PostAuthor {
  id: string;
  name: string;
  bio: string;
  role: string;
  avatar_url: string;
}

export interface PostCategory {
  slug: string;
  title: string;
  description: string;
}

export interface PostSummary {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  cover_image: string;
  status: string;
  views: number;
  reading_time: number;
  category_slug: string;
  author_id: string;
  published_at: string | null;
  created_at: string;
  author: PostAuthor | null;
  category: PostCategory | null;
  likesCount: number;
  commentsCount: number;
}

export interface PostComment {
  id: string;
  content: string;
  created_at: string;
  author_id: string;
  author: {
    id: string;
    name: string;
    avatar_url: string;
    role: string;
  } | null;
}

export interface PostDetail extends PostSummary {
  content: string;
  comments: PostComment[];
  isLiked: boolean;
  isBookmarked: boolean;
}

const POST_SUMMARY_SELECT = `
  id,
  slug,
  title,
  excerpt,
  cover_image,
  status,
  views,
  reading_time,
  category_slug,
  author_id,
  published_at,
  created_at,
  author:profiles!posts_author_id_fkey (
    id,
    name,
    bio,
    role,
    avatar_url
  ),
  category:categories!posts_category_slug_fkey (
    slug,
    title,
    description
  ),
  post_likes (count),
  comments (count)
`;

function mapPostSummary(row: Record<string, unknown>): PostSummary {
  const likesArr = row.post_likes as Array<{ count: number }> | null;
  const commentsArr = row.comments as Array<{ count: number }> | null;
  return {
    id: row.id as string,
    slug: row.slug as string,
    title: row.title as string,
    excerpt: (row.excerpt as string) || "",
    cover_image: (row.cover_image as string) || "",
    status: row.status as string,
    views: (row.views as number) ?? 0,
    reading_time: (row.reading_time as number) ?? 1,
    category_slug: row.category_slug as string,
    author_id: row.author_id as string,
    published_at: (row.published_at as string | null) ?? null,
    created_at: row.created_at as string,
    author: (row.author as PostAuthor | null) ?? null,
    category: (row.category as PostCategory | null) ?? null,
    likesCount: likesArr?.[0]?.count ?? 0,
    commentsCount: commentsArr?.[0]?.count ?? 0,
  };
}

export async function getPublishedPosts(options?: {
  page?: number;
  pageSize?: number;
  category?: string;
  query?: string;
}): Promise<{ posts: PostSummary[]; totalCount: number; totalPages: number }> {
  const page = Math.max(1, options?.page ?? 1);
  const pageSize = options?.pageSize ?? 8;
  const category = options?.category?.trim();
  const query = options?.query?.trim();

  const supabase = await createClient();
  let dbQuery = supabase
    .from("posts")
    .select(POST_SUMMARY_SELECT, { count: "exact" })
    .eq("status", "published")
    .order("published_at", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false });

  if (category) {
    dbQuery = dbQuery.eq("category_slug", category);
  }

  if (query) {
    const safeQ = query.replace(/[%_]/g, "");
    if (safeQ) {
      dbQuery = dbQuery.or(
        `title.ilike.%${safeQ}%,excerpt.ilike.%${safeQ}%,content.ilike.%${safeQ}%`
      );
    }
  }

  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;
  dbQuery = dbQuery.range(from, to);

  const { data, count, error } = await dbQuery;

  if (error) {
    console.error("getPublishedPosts error:", error.message);
    return { posts: [], totalCount: 0, totalPages: 1 };
  }

  const totalCount = count ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const posts = (data ?? []).map((row) =>
    mapPostSummary(row as unknown as Record<string, unknown>)
  );

  return { posts, totalCount, totalPages };
}

export async function getPopularPosts(limit = 5): Promise<PostSummary[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("posts")
    .select(POST_SUMMARY_SELECT)
    .eq("status", "published")
    .order("views", { ascending: false })
    .limit(limit);

  if (error) {
    console.error("getPopularPosts error:", error.message);
    return [];
  }

  return (data ?? []).map((row) =>
    mapPostSummary(row as unknown as Record<string, unknown>)
  );
}

export async function getCategories(): Promise<PostCategory[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("categories")
    .select("slug, title, description")
    .order("title", { ascending: true });

  if (error) {
    console.error("getCategories error:", error.message);
    return [];
  }

  return data ?? [];
}

export async function getCategoryBySlug(
  slug: string
): Promise<PostCategory | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("categories")
    .select("slug, title, description")
    .eq("slug", slug)
    .maybeSingle();

  if (error) {
    console.error("getCategoryBySlug error:", error.message);
    return null;
  }

  return data;
}

export async function getPostBySlug(
  slug: string,
  currentUserId?: string
): Promise<PostDetail | null> {
  const decodedSlug = decodeURIComponent(slug);
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("posts")
    .select(
      `
      ${POST_SUMMARY_SELECT},
      content
    `
    )
    .eq("slug", decodedSlug)
    .maybeSingle();

  if (error || !data) {
    if (error) console.error("getPostBySlug error:", error.message);
    return null;
  }

  const row = data as unknown as Record<string, unknown>;
  const postId = row.id as string;

  const [commentsRes, likeRes, bookmarkRes] = await Promise.all([
    supabase
      .from("comments")
      .select(
        `
        id,
        content,
        created_at,
        author_id,
        author:profiles!comments_author_id_fkey (
          id,
          name,
          avatar_url,
          role
        )
      `
      )
      .eq("post_id", postId)
      .order("created_at", { ascending: false }),
    currentUserId
      ? supabase
          .from("post_likes")
          .select("post_id")
          .eq("post_id", postId)
          .eq("user_id", currentUserId)
          .maybeSingle()
      : Promise.resolve({ data: null }),
    currentUserId
      ? supabase
          .from("post_bookmarks")
          .select("post_id")
          .eq("post_id", postId)
          .eq("user_id", currentUserId)
          .maybeSingle()
      : Promise.resolve({ data: null }),
  ]);

  const summary = mapPostSummary(row);

  return {
    ...summary,
    content: (row.content as string) || "",
    comments: (commentsRes.data ?? []) as unknown as PostComment[],
    isLiked: Boolean(likeRes.data),
    isBookmarked: Boolean(bookmarkRes.data),
  };
}

export async function getAuthorDashboardData(userId: string) {
  const supabase = await createClient();

  const [profileRes, postsRes, bookmarksRes] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, name, bio, role, avatar_url")
      .eq("id", userId)
      .maybeSingle(),
    supabase
      .from("posts")
      .select(POST_SUMMARY_SELECT)
      .eq("author_id", userId)
      .order("updated_at", { ascending: false }),
    supabase
      .from("post_bookmarks")
      .select(
        `
        created_at,
        post:posts!post_bookmarks_post_id_fkey (
          ${POST_SUMMARY_SELECT}
        )
      `
      )
      .eq("user_id", userId)
      .order("created_at", { ascending: false }),
  ]);

  const allPosts = (postsRes.data ?? []).map((row) =>
    mapPostSummary(row as unknown as Record<string, unknown>)
  );

  const publishedPosts = allPosts.filter((p) => p.status === "published");
  const draftPosts = allPosts.filter((p) => p.status === "draft");

  const bookmarkedPosts = (bookmarksRes.data ?? [])
    .map((item) => {
      const post = (item as unknown as { post: Record<string, unknown> | null })
        .post;
      return post ? mapPostSummary(post) : null;
    })
    .filter((p): p is PostSummary => p !== null && p.status === "published");

  return {
    profile: profileRes.data,
    publishedPosts,
    draftPosts,
    bookmarkedPosts,
  };
}

export async function getPublicAuthorProfile(authorId: string) {
  const supabase = await createClient();

  const [profileRes, postsRes] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, name, bio, role, avatar_url, created_at")
      .eq("id", authorId)
      .maybeSingle(),
    supabase
      .from("posts")
      .select(POST_SUMMARY_SELECT)
      .eq("author_id", authorId)
      .eq("status", "published")
      .order("published_at", { ascending: false }),
  ]);

  if (!profileRes.data) return null;

  return {
    profile: profileRes.data,
    posts: (postsRes.data ?? []).map((row) =>
      mapPostSummary(row as unknown as Record<string, unknown>)
    ),
  };
}
