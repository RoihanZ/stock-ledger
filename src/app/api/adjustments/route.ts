import { NextResponse } from "next/server";
import { validateCreateAdjustment } from "@/modules/adjustments/schema";
import {
  listAdjustments,
  recordAdjustment,
} from "@/modules/adjustments/service";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const itemId = searchParams.get("itemId") ?? undefined;

  const adjustments = listAdjustments(itemId);
  return NextResponse.json({ data: adjustments }, { status: 200 });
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

  const validation = validateCreateAdjustment(body);

  if (!validation.ok || !validation.data) {
    return NextResponse.json(
      { errors: validation.errors ?? ["Invalid adjustment input."] },
      { status: 400 },
    );
  }

  try {
    const created = recordAdjustment(validation.data);
    return NextResponse.json({ data: created }, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to record adjustment.";
    const status = message.includes("not found") ? 404 : 422;
    return NextResponse.json({ errors: [message] }, { status });
  }
}
