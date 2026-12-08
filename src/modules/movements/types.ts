export type MovementType = "IN" | "OUT";

export interface StockMovement {
  id: string;
  itemId: string;
  type: MovementType;
  quantity: number;
  note?: string;
  createdAt: string;
}

export interface CreateMovementInput {
  itemId: string;
  type: MovementType;
  quantity: number;
  note?: string;
}
