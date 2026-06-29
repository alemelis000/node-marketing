import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSupabaseAdmin } from "@/lib/supabase";

export const runtime = "nodejs";

const schema = z.object({
  email: z.string().email(),
  domain: z.string().min(3).max(200),
  notifyMe: z.boolean().default(true),
  scan: z.record(z.unknown()).optional(),
});

async function sendNotifyEmail(email: string, domain: string, notifyMe: boolean) {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.NOTIFY_EMAIL;
  if (!apiKey || !to) return;

  await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: "node. marketing <onboarding@resend.dev>",
      to: [to],
      subject: `[node marketing] New lead — ${domain}`,
      text: `Email: ${email}\nDomain: ${domain}\nNotify me: ${notifyMe ? "yes" : "no"}`,
    }),
  }).catch(() => {});
}

export async function POST(req: NextRequest) {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: "invalid_request" }, { status: 400 });
  }

  const { email, domain, notifyMe, scan } = parsed.data;
  const db = getSupabaseAdmin();

  if (db) {
    const { error } = await db.from("marketing_leads").insert({
      email: email.toLowerCase().trim(),
      domain: domain.toLowerCase().trim(),
      scan_json: scan ?? {},
      notify_me: notifyMe,
    });

    if (error && !error.message.includes("duplicate")) {
      console.error("[leads]", error.message);
      return NextResponse.json({ ok: false, error: "db_error" }, { status: 500 });
    }
  } else {
    console.warn("[leads] Supabase not configured — lead logged only:", email, domain);
  }

  if (notifyMe) {
    await sendNotifyEmail(email, domain, notifyMe);
  }

  return NextResponse.json({ ok: true });
}
