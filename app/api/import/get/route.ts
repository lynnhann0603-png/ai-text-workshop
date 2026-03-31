import { NextResponse } from "next/server";
import { clearImportedText } from "@/lib/imported-text";

export async function GET() {
  const text = clearImportedText();
  return NextResponse.json({ text });
}
