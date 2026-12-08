import { NextResponse } from "next/server";
import { validateCreateMovement } from "@/modules/movements/schema";
import { listMovements, recordMovement } from "@/modules/movements/service";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const itemId = searchParams.get("itemId") ?? undefined;

  const movements = listMovements(itemId);
  return NextResponse.json({ data: movements }, { status: 200 });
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

  const validation = validateCreateMovement(body);

  if (!validation.ok || !validation.data) {
    return NextResponse.json(
      { errors: validation.errors ?? ["Invalid movement input."] },
      { status: 400 },
    );
  }

  try {
    const created = recordMovement(validation.data);
    return NextResponse.json({ data: created }, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to record movement.";
    const status = message.includes("not found") ? 404 : 422;
    return NextResponse.json({ errors: [message] }, { status });
  }
}
