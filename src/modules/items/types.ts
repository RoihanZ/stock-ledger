export type ItemUnit = "pcs" | "box" | "kg" | "liter";

export interface Item {
  id: string;
  sku: string;
  name: string;
  unit: ItemUnit;
  currentStock: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateItemInput {
  sku: string;
  name: string;
  unit: ItemUnit;
  initialStock?: number;
}
