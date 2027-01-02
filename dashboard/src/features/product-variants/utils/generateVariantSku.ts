export function generateVariantSku(productId: number): string {
  if (!Number.isSafeInteger(productId) || productId <= 0) {
    throw new Error("Invalid product ID.");
  }

  const uniqueCode = crypto
    .randomUUID()
    .replaceAll("-", "")
    .slice(0, 8)
    .toUpperCase();

  return `VAR-${productId}-${uniqueCode}`;
}
