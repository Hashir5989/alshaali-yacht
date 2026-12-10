import { NextResponse } from "next/server";
import { requireApiAuth } from "@/lib/auth/rbac";

export async function GET() {
  const { user, errorResponse } = await requireApiAuth();
  if (errorResponse) return errorResponse;

  return NextResponse.json(
    { user },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
