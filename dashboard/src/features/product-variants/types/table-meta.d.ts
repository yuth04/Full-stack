import "@tanstack/react-table";

declare module "@tanstack/react-table" {
  interface TableMeta<TData> {
    onViewInventory?: (variant: TData) => void;
    onUpdateProductVariant?: (variant: TData) => void;
    onDeleteProductVariant?: (variant: TData) => void;
    canUpdateProductVariant?: boolean;
    canDeleteProductVariant?: boolean;
  }
}
