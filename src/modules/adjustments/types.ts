export interface StockAdjustment {
  id: string;
  itemId: string;
  previousStock: number;
  newStock: number;
  delta: number;
  reason: string;
  createdAt: string;
}

export interface CreateAdjustmentInput {
  itemId: string;
  actualStock: number;
  reason: string;
}
