import { db } from "@/lib/db";
import { findItemById } from "@/modules/items/service";
import { CreateAdjustmentInput, StockAdjustment } from "./types";

export function listAdjustments(itemId?: string): StockAdjustment[] {
  if (!itemId) {
    return [...db.adjustments];
  }
  return db.adjustments.filter((adj) => adj.itemId === itemId);
}

export function recordAdjustment(
  input: CreateAdjustmentInput,
): StockAdjustment {
  const item = findItemById(input.itemId);

  if (!item) {
    throw new Error(`Item with ID "${input.itemId}" not found.`);
  }

  const delta = input.actualStock - item.currentStock;

  if (delta === 0) {
    throw new Error(
      `No adjustment needed: actual stock already matches current stock (${item.currentStock}).`,
    );
  }

  const now = new Date().toISOString();
  const previousStock = item.currentStock;

  item.currentStock = input.actualStock;
  item.updatedAt = now;

  const adjustment: StockAdjustment = {
    id: crypto.randomUUID(),
    itemId: item.id,
    previousStock,
    newStock: input.actualStock,
    delta,
    reason: input.reason,
    createdAt: now,
  };

  db.adjustments.push(adjustment);
  return adjustment;
}
