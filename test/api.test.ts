import { beforeEach, describe, expect, it } from "vitest";
import {
  POST as createAdjustmentRoute,
  GET as getAdjustments,
} from "@/app/api/adjustments/route";
import {
  GET as getItems,
  POST as createItemRoute,
} from "@/app/api/items/route";
import {
  POST as createMovementRoute,
  GET as getMovements,
} from "@/app/api/movements/route";
import { db } from "@/lib/db";

function resetStore() {
  db.items.length = 0;
  db.movements.length = 0;
  db.adjustments.length = 0;
}

function jsonRequest(url: string, body: unknown, method = "POST") {
  return new Request(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("Ledger API route integration", () => {
  beforeEach(() => {
    resetStore();
  });

  it("supports end-to-end item creation, IN/OUT movements, and stock adjustment via API", async () => {
    const createItemRes = await createItemRoute(
      jsonRequest("http://localhost/api/items", {
        sku: "brg-001",
        name: "Cat6 LAN Cable",
        unit: "box",
        initialStock: 10,
      }),
    );
    expect(createItemRes.status).toBe(201);
    const createdItem = await createItemRes.json();
    const itemId = createdItem.data.id as string;
    expect(createdItem.data.sku).toBe("BRG-001");

    const moveOutRes = await createMovementRoute(
      jsonRequest("http://localhost/api/movements", {
        itemId,
        type: "OUT",
        quantity: 4,
        note: "Site installation",
      }),
    );
    expect(moveOutRes.status).toBe(201);

    const moveInRes = await createMovementRoute(
      jsonRequest("http://localhost/api/movements", {
        itemId,
        type: "IN",
        quantity: 2,
        note: "Restock",
      }),
    );
    expect(moveInRes.status).toBe(201);

    // Stok setelah 10 - 4 + 2 = 8
    const adjustRes = await createAdjustmentRoute(
      jsonRequest("http://localhost/api/adjustments", {
        itemId,
        actualStock: 7,
        reason: "1 damaged box during audit",
      }),
    );
    expect(adjustRes.status).toBe(201);
    const adjusted = await adjustRes.json();
    expect(adjusted.data.previousStock).toBe(8);
    expect(adjusted.data.newStock).toBe(7);
    expect(adjusted.data.delta).toBe(-1);

    const movementsRes = await getMovements(
      new Request("http://localhost/api/movements"),
    );
    expect(movementsRes.status).toBe(200);
    const movementsJson = await movementsRes.json();
    expect(movementsJson.data).toHaveLength(2);

    const adjustmentsRes = await getAdjustments(
      new Request("http://localhost/api/adjustments"),
    );
    expect(adjustmentsRes.status).toBe(200);
    const adjustmentsJson = await adjustmentsRes.json();
    expect(adjustmentsJson.data).toHaveLength(1);
  });

  it("returns 409 on duplicate SKU", async () => {
    const payload = {
      sku: "BRG-001",
      name: "Cat6 LAN Cable",
      unit: "box",
      initialStock: 5,
    };

    const first = await createItemRoute(
      jsonRequest("http://localhost/api/items", payload),
    );
    expect(first.status).toBe(201);

    const duplicate = await createItemRoute(
      jsonRequest("http://localhost/api/items", {
        ...payload,
        sku: "brg-001",
      }),
    );
    expect(duplicate.status).toBe(409);
  });

  it("returns 400 or 404 on invalid payload or unknown item", async () => {
    const invalidItemRes = await createItemRoute(
      jsonRequest("http://localhost/api/items", {
        sku: "",
        name: "",
        unit: "invalid-unit",
        initialStock: -1,
      }),
    );
    expect(invalidItemRes.status).toBe(400);

    const missingItemMovementRes = await createMovementRoute(
      jsonRequest("http://localhost/api/movements", {
        itemId: "non-existent-id",
        type: "OUT",
        quantity: 1,
      }),
    );
    expect([400, 404]).toContain(missingItemMovementRes.status);
  });
});
