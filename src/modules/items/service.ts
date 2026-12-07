import { db } from "@/lib/db";
import { CreateItemInput, Item } from "./types";

export function listItems(): Item[] {
  return [...db.items];
}

export function findItemById(id: string): Item | undefined {
  return db.items.find((item) => item.id === id);
}

export function createItem(input: CreateItemInput): Item {
  const duplicateSku = db.items.some(
    (item) => item.sku.toLowerCase() === input.sku.toLowerCase(),
  );

  if (duplicateSku) {
    throw new Error(`SKU "${input.sku}" already exists.`);
  }

  const now = new Date().toISOString();
  const newItem: Item = {
    id: crypto.randomUUID(),
    sku: input.sku,
    name: input.name,
    unit: input.unit,
    currentStock: input.initialStock ?? 0,
    createdAt: now,
    updatedAt: now,
  };

  db.items.push(newItem);
  return newItem;
}
