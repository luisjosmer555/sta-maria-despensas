import { NextResponse } from "next/server";
import { query } from "@/libs/mysql";

export async function GET() {
  const rows = await query("SELECT NOW() AS ahora");
  return NextResponse.json(rows);
}
