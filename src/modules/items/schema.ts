import { CreateItemInput, ItemUnit } from "./types";

const ALLOWED_UNITS: ItemUnit[] = ["pcs", "box", "kg", "liter"];

export interface ValidationResult<T> {
  ok: boolean;
  data?: T;
  errors?: string[];
}

export function validateCreateItem(
  raw: unknown,
): ValidationResult<CreateItemInput> {
  const errors: string[] = [];

  if (typeof raw !== "object" || raw === null) {
    return { ok: false, errors: ["Invalid item payload."] };
  }
  const input = raw as Record<string, unknown>;
  const sku = typeof input.sku === "string" ? input.sku.trim() : "";
  const name = typeof input.name === "string" ? input.name.trim() : "";
  const unit = input.unit as ItemUnit;
  const initialStock =
    input.initialStock === undefined ? 0 : Number(input.initialStock);

  if (!sku) {
    errors.push("Item SKU is required.");
  }

  if (!name) {
    errors.push("Invalid name unit.");
  }

  if (!ALLOWED_UNITS.includes(unit)) {
    errors.push("Invalid item unit.");
  }

  if (!Number.isFinite(initialStock) || initialStock < 0) {
    errors.push("Initial stock must be zero or greater.");
  }

  if (errors.length > 0) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    data: {
      sku: sku.toUpperCase(),
      name,
      unit,
      initialStock,
    },
  };
}
