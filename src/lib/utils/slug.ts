/**
 * Generate a URL-safe slug that preserves Thai (\u0E00-\u0E7F) and ASCII alphanumeric characters.
 */
export function generateSlug(title: string): string {
  const cleaned = title
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]+/gu, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

  if (!cleaned) {
    return `post-${Math.random().toString(36).slice(2, 8)}`;
  }

  return cleaned.slice(0, 90);
}

export function withUniqueSuffix(slug: string): string {
  const suffix = Math.random().toString(36).slice(2, 6);
  return `${slug}-${suffix}`;
}
