export interface InventoryBalance {
  id: number;
  productId: number;
  variantId: number | null;
  warehouseId: number;
  locationId: number | null;
  quantityOnHand: number;
  quantityReserved: number;
  quantityDamaged: number;
  reorderLevel: number;
  product?: {
    id: number;
    productName: string;
    image: string | null;
  };
  variant?: {
    id: number;
    variantName: string;
    sku: string | null;
  } | null;
  warehouse?: {
    id: number;
    name: string;
    code: string;
  };
  location?: {
    id: number;
    name: string;
    code: string;
  } | null;
}

export interface InventoryLedgerEntry {
  id: number;
  transactionReference: string;
  movementType: string;
  productId: number;
  variantId: number | null;
  warehouseId: number;
  batchId: number | null;
  quantityIn: number;
  quantityOut: number;
  balanceAfter: number;
  unitCost: string;
  reason: string | null;
  createdAt: string;
  product?: {
    id: number;
    productName: string;
    image?: string | null;
  };
  variant?: {
    id: number;
    variantName: string;
    sku?: string | null;
  } | null;
  warehouse?: {
    id: number;
    name: string;
    code: string;
  };
}

export interface InventoryOverview {
  activeWarehouses: number;
  quantityOnHand: number;
  quantityReserved: number;
  quantityDamaged: number;
  lowStockPositions: number;
  postedTransactions: number;
  legacyStockPending: {
    products: number;
    quantity: number;
  };
  recentLedger: InventoryLedgerEntry[];
}

export interface Warehouse {
  id: number;
  code: string;
  name: string;
  address: string | null;
  phone: string | null;
  email: string | null;
  isActive: boolean;
  isDefault: boolean;
  locations?: WarehouseLocation[];
}

export interface WarehouseLocation {
  id: number;
  warehouseId: number;
  parentLocationId: number | null;
  code: string;
  name: string;
  isActive: boolean;
}
