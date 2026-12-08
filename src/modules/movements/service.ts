import { db } from "@/lib/db";
import { findItemById } from "@/modules/items/service";
import { CreateMovementInput, StockMovement } from "./types";

export function listMovements(itemId?: string): StockMovement[] {
  if (!itemId) {
    return [...db.movements];
  }
  return db.movements.filter((movement) => movement.itemId === itemId);
}

export function recordMovement(input: CreateMovementInput): StockMovement {
  const item = findItemById(input.itemId);

  if (!item) {
    throw new Error(`Item with ID "${input.itemId}" not found.`);
  }

  if (input.type === "OUT" && item.currentStock < input.quantity) {
    throw new Error(
      `Insufficient stock for "${item.name}". Available: ${item.currentStock}, requested: ${input.quantity}.`,
    );
  }

  const now = new Date().toISOString();
  const delta = input.type === "IN" ? input.quantity : -input.quantity;

  item.currentStock += delta;
  item.updatedAt = now;

  const movement: StockMovement = {
    id: crypto.randomUUID(),
    itemId: item.id,
    type: input.type,
    quantity: input.quantity,
    note: input.note,
    createdAt: now,
  };

  db.movements.push(movement);
  return movement;
}
