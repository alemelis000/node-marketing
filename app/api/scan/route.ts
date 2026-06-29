import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { analyzeSite } from "@/lib/scan-analyzer";
import { buildGaps, scoreReadiness } from "@/lib/gaps";

export const runtime = "nodejs";
export const maxDuration = 30;

const schema = z.object({ url: z.string().min(3).max(300) });

export async function POST(req: NextRequest) {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: "invalid_url" }, { status: 400 });
  }

  const signals = await analyzeSite(parsed.data.url);
  if (!signals) {
    return NextResponse.json({ ok: false, error: "fetch_failed" }, { status: 502 });
  }

  const gaps = buildGaps(signals);
  const score = scoreReadiness(gaps);

  return NextResponse.json({
    ok: true,
    domain: signals.domain,
    pageTitle: signals.pageTitle,
    score,
    gaps,
    signals,
  });
}
