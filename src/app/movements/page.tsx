"use client";

import { useEffect, useState } from "react";
import { Item } from "@/modules/items/types";
import { MovementType, StockMovement } from "@/modules/movements/types";

export default function MovementsPage() {
  const [items, setItems] = useState<Item[]>([]);
  const [movements, setMovements] = useState<StockMovement[]>([]);
  const [itemId, setItemId] = useState("");
  const [type, setType] = useState<MovementType>("OUT");
  const [quantity, setQuantity] = useState<number>(1);
  const [note, setNote] = useState("");
  const [errors, setErrors] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  async function loadData() {
    const [itemsRes, movementsRes] = await Promise.all([
      fetch("/api/items"),
      fetch("/api/movements"),
    ]);

    if (itemsRes.ok) {
      const itemsJson = await itemsRes.json();
      const loadedItems: Item[] = itemsJson.data ?? [];
      setItems(loadedItems);
      setItemId((prev) => prev || loadedItems[0]?.id || "");
    }

    if (movementsRes.ok) {
      const movementsJson = await movementsRes.json();
      setMovements(movementsJson.data ?? []);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  const itemMap = new Map(items.map((item) => [item.id, item]));

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrors([]);
    setSubmitting(true);

    try {
      const res = await fetch("/api/movements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemId, type, quantity, note }),
      });
      const json = await res.json();

      if (!res.ok) {
        setErrors(json.errors ?? ["Failed to record movement."]);
        return;
      }

      setQuantity(1);
      setNote("");
      await loadData();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold">Movements</h1>
        <p className="text-sm text-slate-600">
          Record inbound (IN) and outbound (OUT) stock movements.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-lg border border-slate-200 bg-white p-6"
      >
        <h2 className="text-base font-medium">Record Stock Movement</h2>

        {errors.length > 0 && (
          <ul className="rounded-md bg-red-50 p-3 text-sm text-red-700">
            {errors.map((err) => (
              <li key={err}>{err}</li>
            ))}
          </ul>
        )}

        <div className="grid gap-4 sm:grid-cols-4">
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Item
            </label>
            <select
              value={itemId}
              onChange={(e) => setItemId(e.target.value)}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              required
            >
              {items.length === 0 ? (
                <option value="">No items available</option>
              ) : (
                items.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.sku} — {item.name} (Stock: {item.currentStock})
                  </option>
                ))
              )}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Type
            </label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as MovementType)}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="IN">IN (Inbound)</option>
              <option value="OUT">OUT (Outbound)</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Quantity
            </label>
            <input
              type="number"
              min={1}
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value))}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              required
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">
            Note (Optional)
          </label>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Project deployment / restock"
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <button
          type="submit"
          disabled={submitting || items.length === 0}
          className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
        >
          {submitting ? "Saving..." : "Submit Movement"}
        </button>
      </form>

      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Item</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3 text-right">Quantity</th>
              <th className="px-4 py-3">Note</th>
              <th className="px-4 py-3 text-right">Created</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {movements.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-8 text-center text-slate-500"
                >
                  No movements recorded yet.
                </td>
              </tr>
            ) : (
              movements.map((mov) => {
                const matched = itemMap.get(mov.itemId);
                return (
                  <tr key={mov.id}>
                    <td className="px-4 py-3 font-medium">
                      {matched
                        ? `${matched.sku} — ${matched.name}`
                        : mov.itemId}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block rounded px-2 py-0.5 text-xs font-semibold ${
                          mov.type === "IN"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {mov.type}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-mono">
                      {mov.quantity}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {mov.note || "-"}
                    </td>
                    <td className="px-4 py-3 text-right text-xs text-slate-500">
                      {new Date(mov.createdAt).toLocaleString()}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
