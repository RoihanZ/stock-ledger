import { ValidationResult } from "@/modules/items/schema";
import { CreateAdjustmentInput } from "./types";

export function validateCreateAdjustment(
  raw: unknown,
): ValidationResult<CreateAdjustmentInput> {
  const errors: string[] = [];

  if (typeof raw !== "object" || raw === null) {
    return { ok: false, errors: ["Invalid adjustment payload."] };
  }

  const input = raw as Record<string, unknown>;
  const itemId = typeof input.itemId === "string" ? input.itemId.trim() : "";
  const actualStock = Number(input.actualStock);
  const reason = typeof input.reason === "string" ? input.reason.trim() : "";

  if (!itemId) {
    errors.push("Item ID is required.");
  }

  if (!Number.isFinite(actualStock) || actualStock < 0) {
    errors.push("Actual stock must be zero or greater.");
  }

  if (!reason) {
    errors.push("Adjustment reason is required.");
  }

  if (errors.length > 0) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    data: {
      itemId,
      actualStock,
      reason,
    },
  };
}
