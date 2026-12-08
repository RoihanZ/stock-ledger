import { NextResponse } from "next/server";
import { validateCreateItem } from "@/modules/items/schema";
import { createItem, listItems } from "@/modules/items/service";

export async function GET() {
  const items = listItems();
  return NextResponse.json({ data: items }, { status: 200 });
}

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { errors: ["Invalid JSON request body."] },
      { status: 400 },
    );
  }

  const validation = validateCreateItem(body);

  if (!validation.ok || !validation.data) {
    return NextResponse.json(
      { errors: validation.errors ?? ["Invalid item input."] },
      { status: 400 },
    );
  }

  try {
    const created = createItem(validation.data);
    return NextResponse.json({ data: created }, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to create item.";
    return NextResponse.json({ errors: [message] }, { status: 409 });
  }
}
