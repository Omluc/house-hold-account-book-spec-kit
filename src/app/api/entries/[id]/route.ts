import { type NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { deleteEntry, getEntry } from "@/app/(dashboard)/_lib/entries";

const idSchema = z.string().uuid();

export async function GET(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const parsed = idSchema.safeParse(id);
  if (!parsed.success) {
    return NextResponse.json(
      { error: { code: "INVALID_ID", message: "Invalid id" } },
      { status: 400 },
    );
  }
  const entry = await getEntry(id);
  if (!entry)
    return NextResponse.json(
      { error: { code: "NOT_FOUND", message: "Not found" } },
      { status: 404 },
    );
  return NextResponse.json(entry);
}

export async function DELETE(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const parsed = idSchema.safeParse(id);
  if (!parsed.success) {
    return NextResponse.json(
      { error: { code: "INVALID_ID", message: "Invalid id" } },
      { status: 400 },
    );
  }
  const deleted = await deleteEntry(id);
  if (!deleted) {
    return NextResponse.json(
      { error: { code: "NOT_FOUND", message: "Entry not found" } },
      { status: 404 },
    );
  }
  return NextResponse.json({ ok: true });
}
