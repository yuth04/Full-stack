export function generateVariantSku(): string {
  const uniqueCode = crypto
    .randomUUID()
    .replaceAll("-", "")
    .slice(0, 8)
    .toUpperCase();

  return `SKU-${uniqueCode}`;
}