import { NextRequest, NextResponse } from "next/server";

/** Stub — ISR revalidation lands in Phase 1, Week 2–3 per spec. */
export async function GET(request: NextRequest) {
  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return new NextResponse("Unauthorized", { status: 401 });
  }
  return NextResponse.json({ ok: true, message: "revalidate stub — implement in Week 2–3" });
}
