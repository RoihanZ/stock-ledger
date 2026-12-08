import { Item } from "@/modules/items/types";
import { StockMovement } from "@/modules/movements/types";

export interface LedgerStore {
  items: Item[];
  movements: StockMovement[];
}

const globalForLedger = globalThis as typeof globalThis & {
  __stockLedgerStore?: LedgerStore;
};

export const db: LedgerStore = globalForLedger.__stockLedgerStore ?? {
  items: [],
  movements: [],
};

if (process.env.NODE_ENV !== "production") {
  globalForLedger.__stockLedgerStore = db;
}
