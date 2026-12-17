export const productVariantKeys = {
  all: ["product-variants"] as const,
  list: (page: number, limit: number) =>
    [...productVariantKeys.all, "list", { page, limit }] as const,
  byProduct: (productId: number) =>
    [...productVariantKeys.all, "product", productId] as const,
  detail: (productId: number, id: number) =>
    [...productVariantKeys.all, "detail", productId, id] as const,
};
