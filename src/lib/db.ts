import { Item } from "@/modules/items/types";

export interface LedgerStore {
  items: Item[];
}

const globalForLedger = globalThis as typeof globalThis & {
  __stockLedgerStore?: LedgerStore;
};

export const db: LedgerStore = globalForLedger.__stockLedgerStore ?? {
  items: [],
};

if (process.env.NODE_ENV !== "production") {
  globalForLedger.__stockLedgerStore = db;
}
