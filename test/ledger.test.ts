import { beforeEach, describe, expect, it } from "vitest";
import { validateCreateItem } from "@/modules/items/schema";
import { createItem, findItemById, listItems } from "@/modules/items/service";
import { validateCreateMovement } from "@/modules/movements/schema";
import { listMovements, recordMovement } from "@/modules/movements/service";
import { validateCreateAdjustment } from "@/modules/adjustments/schema";
import {
  listAdjustments,
  recordAdjustment,
} from "@/modules/adjustments/service";
import { resetDb } from "./helpers/reset-db";

describe("Items module", () => {
  beforeEach(() => {
    resetDb();
  });

  it("normalizes SKU to uppercase and creates an item", () => {
    const validation = validateCreateItem({
      sku: " brg-001 ",
      name: "Cat6 LAN Cable",
      unit: "box",
      initialStock: 10,
    });

    expect(validation.ok).toBe(true);
    const item = createItem(validation.data!);

    expect(item.sku).toBe("BRG-001");
    expect(item.currentStock).toBe(10);
    expect(listItems()).toHaveLength(1);
  });

  it("rejects duplicate SKU regardless of letter casing", () => {
    createItem({
      sku: "BRG-001",
      name: "Cat6 LAN Cable",
      unit: "box",
      initialStock: 5,
    });

    expect(() =>
      createItem({
        sku: "brg-001",
        name: "Duplicate Item",
        unit: "box",
      }),
    ).toThrow(/already exists/i);
  });

  it("rejects negative initial stock and invalid units", () => {
    const validation = validateCreateItem({
      sku: "",
      name: "",
      unit: "gallon",
      initialStock: -2,
    });

    expect(validation.ok).toBe(false);
    expect(validation.errors).toHaveLength(4);
  });
});

describe("Movements module", () => {
  beforeEach(() => {
    resetDb();
  });

  it("increases and decreases item stock on IN and OUT movements", () => {
    const item = createItem({
      sku: "BRG-002",
      name: "RJ45 Connector",
      unit: "pack" as never, // or "box"
      initialStock: 10,
    });

    recordMovement({ itemId: item.id, type: "IN", quantity: 5 });
    expect(findItemById(item.id)?.currentStock).toBe(15);

    recordMovement({
      itemId: item.id,
      type: "OUT",
      quantity: 4,
      note: "Site installation",
    });
    expect(findItemById(item.id)?.currentStock).toBe(11);
    expect(listMovements(item.id)).toHaveLength(2);
  });

  it("prevents OUT movement when stock is insufficient", () => {
    const item = createItem({
      sku: "BRG-003",
      name: "Router Mikrotik",
      unit: "pcs",
      initialStock: 2,
    });

    expect(() =>
      recordMovement({ itemId: item.id, type: "OUT", quantity: 3 }),
    ).toThrow(/insufficient stock/i);

    expect(findItemById(item.id)?.currentStock).toBe(2);
    expect(listMovements(item.id)).toHaveLength(0);
  });

  it("validates movement payload", () => {
    const validation = validateCreateMovement({
      itemId: "",
      type: "TRANSFER",
      quantity: 0,
    });

    expect(validation.ok).toBe(false);
    expect(validation.errors).toHaveLength(3);
  });
});

describe("Adjustments module", () => {
  beforeEach(() => {
    resetDb();
  });

  it("reconciles stock to actual count and records signed delta", () => {
    const item = createItem({
      sku: "BRG-004",
      name: "Patch Panel 24 Port",
      unit: "pcs",
      initialStock: 10,
    });

    const adj = recordAdjustment({
      itemId: item.id,
      actualStock: 8,
      reason: "Physical stock opname shrinkage",
    });

    expect(adj.previousStock).toBe(10);
    expect(adj.newStock).toBe(8);
    expect(adj.delta).toBe(-2);
    expect(findItemById(item.id)?.currentStock).toBe(8);
    expect(listAdjustments(item.id)).toHaveLength(1);
  });

  it("rejects adjustment when actualStock equals currentStock", () => {
    const item = createItem({
      sku: "BRG-005",
      name: "Switch 8 Port",
      unit: "pcs",
      initialStock: 6,
    });

    expect(() =>
      recordAdjustment({
        itemId: item.id,
        actualStock: 6,
        reason: "Routine check",
      }),
    ).toThrow(/no adjustment needed/i);
  });

  it("requires a non-empty reason", () => {
    const validation = validateCreateAdjustment({
      itemId: "some-id",
      actualStock: 5,
      reason: "   ",
    });

    expect(validation.ok).toBe(false);
    expect(validation.errors).toContain("Adjustment reason is required.");
  });
});
