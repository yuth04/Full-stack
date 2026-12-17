import type { RowData } from "@tanstack/react-table";
import type { Brand } from "@/features/brands/types/brand";
import type { Category } from "@/features/categories/types/category.type";

declare module "@tanstack/react-table" {
  interface TableMeta<TData extends RowData> {
    onAddProduct?: () => void;
    onDeleteProduct?: (product: TData) => void;
    onUpdateProduct?: (product: TData) => void;
    canDeleteProduct?: boolean;
    canUpdateProduct?: boolean;
    onDeleteProductVariant?: (variant: TData) => void;
    onUpdateProductVariant?: (variant: TData) => void;
    canDeleteProductVariant?: boolean;
    canUpdateProductVariant?: boolean;
    onDeleteBrand?: (brand: Brand) => void;
    onUpdateBrand?: (brand: Brand) => void;
    canDeleteBrand?: boolean;
    canUpdateBrand?: boolean;
    onDeleteCategory?: (category: Category) => void;
    onUpdateCategory?: (category: Category) => void;
    canDeleteCategory?: boolean;
    canUpdateCategory?: boolean;
  }
}
