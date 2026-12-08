import { Suspense } from "react";
import Link from "next/link";
import { listAdjustments } from "@/modules/adjustments/service";
import { listItems } from "@/modules/items/service";
import { listMovements } from "@/modules/movements/service";

function DashboardContent() {
  const items = listItems();
  const movements = listMovements();
  const adjustments = listAdjustments();

  const totalUnits = items.reduce((sum, item) => sum + item.currentStock, 0);
  const lowStockItems = items.filter((item) => item.currentStock <= 2);
  const itemMap = new Map(items.map((item) => [item.id, item]));
  const recentMovements = [...movements].reverse().slice(0, 5);

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-4">
        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium uppercase text-slate-500">
            Total SKUs
          </p>
          <p className="mt-2 text-2xl font-semibold">{items.length}</p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium uppercase text-slate-500">
            Total Units on Hand
          </p>
          <p className="mt-2 text-2xl font-semibold">{totalUnits}</p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium uppercase text-slate-500">
            Total Movements
          </p>
          <p className="mt-2 text-2xl font-semibold">{movements.length}</p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium uppercase text-slate-500">
            Adjustments
          </p>
          <p className="mt-2 text-2xl font-semibold">{adjustments.length}</p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <section className="rounded-lg border border-slate-200 bg-white p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-medium">Low Stock Watchlist (≤ 2)</h2>
            <Link
              href="/items"
              className="text-xs font-medium text-slate-600 hover:text-slate-900"
            >
              View all →
            </Link>
          </div>

          {lowStockItems.length === 0 ? (
            <p className="text-sm text-slate-500">
              All registered items have healthy stock levels.
            </p>
          ) : (
            <ul className="divide-y divide-slate-200 text-sm">
              {lowStockItems.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between py-2.5"
                >
                  <div>
                    <span className="font-mono font-medium">{item.sku}</span> —{" "}
                    <span>{item.name}</span>
                  </div>
                  <span className="rounded bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800">
                    {item.currentStock} {item.unit}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-lg border border-slate-200 bg-white p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-medium">Recent Movements</h2>
            <Link
              href="/movements"
              className="text-xs font-medium text-slate-600 hover:text-slate-900"
            >
              View all →
            </Link>
          </div>

          {recentMovements.length === 0 ? (
            <p className="text-sm text-slate-500">No movements recorded yet.</p>
          ) : (
            <ul className="divide-y divide-slate-200 text-sm">
              {recentMovements.map((mov) => {
                const item = itemMap.get(mov.itemId);
                return (
                  <li
                    key={mov.id}
                    className="flex items-center justify-between py-2.5"
                  >
                    <div>
                      <span className="font-medium">
                        {item ? item.sku : mov.itemId}
                      </span>{" "}
                      <span className="text-slate-500">
                        ({mov.note || "No note"})
                      </span>
                    </div>
                    <span
                      className={`font-mono text-xs font-semibold ${
                        mov.type === "IN"
                          ? "text-emerald-700"
                          : "text-amber-700"
                      }`}
                    >
                      {mov.type} {mov.quantity}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}

export default function DashboardPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <p className="text-sm text-slate-600">
          Overview of inventory items, stock levels, and recent ledger activity.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="rounded-lg border border-slate-200 bg-white p-6 text-sm text-slate-500">
            Loading dashboard summary...
          </div>
        }
      >
        <DashboardContent />
      </Suspense>
    </div>
  );
}
