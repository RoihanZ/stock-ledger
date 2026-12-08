"use client";

import { useEffect, useState } from "react";
import { StockAdjustment } from "@/modules/adjustments/types";
import { Item } from "@/modules/items/types";

export default function AdjustmentsPage() {
  const [items, setItems] = useState<Item[]>([]);
  const [adjustments, setAdjustments] = useState<StockAdjustment[]>([]);
  const [itemId, setItemId] = useState("");
  const [actualStock, setActualStock] = useState<number>(0);
  const [reason, setReason] = useState("");
  const [errors, setErrors] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  async function loadData() {
    const [itemsRes, adjustmentsRes] = await Promise.all([
      fetch("/api/items"),
      fetch("/api/adjustments"),
    ]);

    if (itemsRes.ok) {
      const itemsJson = await itemsRes.json();
      const loadedItems: Item[] = itemsJson.data ?? [];
      setItems(loadedItems);
      setItemId((prev) => {
        const selectedId = prev || loadedItems[0]?.id || "";
        const selected = loadedItems.find((i) => i.id === selectedId);
        if (selected && !prev) {
          setActualStock(selected.currentStock);
        }
        return selectedId;
      });
    }

    if (adjustmentsRes.ok) {
      const adjustmentsJson = await adjustmentsRes.json();
      setAdjustments(adjustmentsJson.data ?? []);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  const itemMap = new Map(items.map((item) => [item.id, item]));
  const selectedItem = itemMap.get(itemId);
  const previewDelta = selectedItem
    ? actualStock - selectedItem.currentStock
    : 0;

  function handleSelectItem(nextId: string) {
    setItemId(nextId);
    const found = itemMap.get(nextId);
    if (found) {
      setActualStock(found.currentStock);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrors([]);
    setSubmitting(true);

    try {
      const res = await fetch("/api/adjustments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemId, actualStock, reason }),
      });
      const json = await res.json();

      if (!res.ok) {
        setErrors(json.errors ?? ["Failed to record adjustment."]);
        return;
      }

      setReason("");
      await loadData();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold">Adjustments</h1>
        <p className="text-sm text-slate-600">
          Reconcile physical stock counts and audit inventory discrepancies.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-lg border border-slate-200 bg-white p-6"
      >
        <h2 className="text-base font-medium">Record Stock Adjustment</h2>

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
              onChange={(e) => handleSelectItem(e.target.value)}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              required
            >
              {items.length === 0 ? (
                <option value="">No items available</option>
              ) : (
                items.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.sku} — {item.name} (System: {item.currentStock})
                  </option>
                ))
              )}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Actual Physical Stock
            </label>
            <input
              type="number"
              min={0}
              value={actualStock}
              onChange={(e) => setActualStock(Number(e.target.value))}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              required
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Delta Preview
            </label>
            <div className="flex h-[38px] items-center rounded-md border border-slate-200 bg-slate-50 px-3 font-mono text-sm font-semibold">
              {previewDelta > 0 ? `+${previewDelta}` : previewDelta}
            </div>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">
            Reason (Required)
          </label>
          <input
            type="text"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Monthly stock opname / damaged unit write-off"
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            required
          />
        </div>

        <button
          type="submit"
          disabled={submitting || items.length === 0}
          className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
        >
          {submitting ? "Saving..." : "Apply Adjustment"}
        </button>
      </form>

      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Item</th>
              <th className="px-4 py-3 text-right">Prev</th>
              <th className="px-4 py-3 text-right">New</th>
              <th className="px-4 py-3 text-right">Delta</th>
              <th className="px-4 py-3">Reason</th>
              <th className="px-4 py-3 text-right">Created</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {adjustments.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-8 text-center text-slate-500"
                >
                  No adjustments recorded yet.
                </td>
              </tr>
            ) : (
              adjustments.map((adj) => {
                const matched = itemMap.get(adj.itemId);
                return (
                  <tr key={adj.id}>
                    <td className="px-4 py-3 font-medium">
                      {matched
                        ? `${matched.sku} — ${matched.name}`
                        : adj.itemId}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-slate-600">
                      {adj.previousStock}
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-semibold">
                      {adj.newStock}
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-semibold">
                      <span
                        className={
                          adj.delta > 0 ? "text-emerald-700" : "text-red-700"
                        }
                      >
                        {adj.delta > 0 ? `+${adj.delta}` : adj.delta}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{adj.reason}</td>
                    <td className="px-4 py-3 text-right text-xs text-slate-500">
                      {new Date(adj.createdAt).toLocaleString()}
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
