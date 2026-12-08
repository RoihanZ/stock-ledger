import { db } from "@/lib/db";

export function resetDb() {
  db.items.length = 0;
  db.movements.length = 0;
  db.adjustments.length = 0;
}
