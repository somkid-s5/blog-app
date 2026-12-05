/**
 * Estimate reading time in minutes for bilingual (Thai + English) HTML content.
 */
export function calculateReadingTime(html: string): number {
  const plainText = html
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (!plainText) return 1;

  const thaiChars = (plainText.match(/[\u0E00-\u0E7F]/g) || []).length;
  const nonThaiText = plainText.replace(/[\u0E00-\u0E7F]/g, " ").trim();
  const englishWords = nonThaiText ? nonThaiText.split(/\s+/).length : 0;

  const minutes = thaiChars / 500 + englishWords / 200;
  return Math.max(1, Math.ceil(minutes));
}

export function extractExcerpt(html: string, maxLength = 160): string {
  const plainText = html
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (plainText.length <= maxLength) return plainText;
  return plainText.slice(0, maxLength).trimEnd() + "...";
}
