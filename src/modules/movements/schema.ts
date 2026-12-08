import { ValidationResult } from "@/modules/items/schema";
import { CreateMovementInput, MovementType } from "./types";

const ALLOWED_TYPES: MovementType[] = ["IN", "OUT"];

export function validateCreateMovement(
  raw: unknown,
): ValidationResult<CreateMovementInput> {
  const errors: string[] = [];

  if (typeof raw !== "object" || raw === null) {
    return { ok: false, errors: ["Invalid item payload."] };
  }

  const input = raw as Record<string, unknown>;
  const itemId = typeof input.itemId === "string" ? input.itemId.trim() : "";
  const type = input.type as MovementType;
  const quantity = Number(input.quantity);
  const note = typeof input.note === "string" ? input.note.trim() : undefined;

  if (!itemId) {
    errors.push("Item ID is required.");
  }

  if (!ALLOWED_TYPES.includes(type)) {
    errors.push("Movement type must be IN or OUT.");
  }

  if (!Number.isFinite(quantity) || quantity <= 0) {
    errors.push("Quantity must be greater than zero.");
  }

  if (errors.length > 0) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    data: {
      itemId,
      type,
      quantity,
      note: note || undefined,
    },
  };
}
