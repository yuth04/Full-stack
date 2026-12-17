const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001/api/v1";

// Server origin only, e.g. "http://localhost:3001"
const BASE_URL = new URL(API_URL).origin;

export function buildImageUrl(
  filename: string | null | undefined,
): string | null {
  if (!filename) return null;

  // Already a full URL
  if (/^https?:\/\//i.test(filename)) return filename;

  const cleanFilename = filename.replace(/^\/+/, "");

  // DB saved "uploads/products/img.jpg", so don't add "uploads/" twice
  if (cleanFilename.startsWith("uploads/")) {
    return `${BASE_URL}/${cleanFilename}`;
  }

  // DB saved "img.jpg" or "products/img.jpg"
  return `${BASE_URL}/uploads/${cleanFilename}`;
}