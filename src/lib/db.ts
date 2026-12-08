import { StockAdjustment } from "@/modules/adjustments/types";
import { Item } from "@/modules/items/types";
import { StockMovement } from "@/modules/movements/types";

export interface LedgerStore {
  items: Item[];
  movements: StockMovement[];
  adjustments: StockAdjustment[];
}

const globalForLedger = globalThis as typeof globalThis & {
  __stockLedgerStore?: LedgerStore;
};

export const db: LedgerStore = globalForLedger.__stockLedgerStore ?? {
  items: [],
  movements: [],
  adjustments: [],
};

if (process.env.NODE_ENV !== "production") {
  globalForLedger.__stockLedgerStore = db;
}
