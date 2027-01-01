// src/utils/imageUtils.ts
const DEFAULT_MEDIA_BASE = "https://api-diaba.icode49solution.com";

/**
 * Resolves a product/media image URL and upgrades insecure `http://` URLs
 * (e.g. YiwuGo images) to `https://` so browsers don't block mixed content.
 */
export const resolveImageUrl = (
  path: string | null | undefined,
  baseUrl: string = DEFAULT_MEDIA_BASE
): string | null => {
  if (!path || typeof path !== "string") return null;
  const trimmed = path.trim();
  if (!trimmed || trimmed === "null" || trimmed === "undefined") return null;

  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed.replace(/^http:\/\//i, "https://");
  }

  const cleanPath = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return baseUrl ? `${baseUrl}${cleanPath}` : cleanPath;
};
