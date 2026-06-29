"use client";

import { useState } from "react";
import { ArrowRight, Check, Loader2, Mail, AlertCircle } from "lucide-react";
import type { GapItem } from "@/lib/gaps";

interface ScanResult {
  domain: string;
  pageTitle: string | null;
  score: number;
  gaps: GapItem[];
}

export function SiteAuditTool() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ScanResult | null>(null);
  const [email, setEmail] = useState("");
  const [notifyMe, setNotifyMe] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  async function runScan(e: React.FormEvent) {
    e.preventDefault();
    if (!url.trim()) return;
    setLoading(true);
    setError(null);
    setResult(null);
    setSaved(false);

    try {
      const res = await fetch("/api/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: url.trim() }),
      });
      const data = await res.json();
      if (!data.ok) {
        setError(
          data.error === "fetch_failed"
            ? "Could not reach that site. Check the URL and try again."
            : "Invalid URL"
        );
        return;
      }
      setResult(data);
    } catch {
      setError("Network error. Try again.");
    } finally {
      setLoading(false);
    }
  }

  async function saveLead(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim() || !result) return;
    setSaving(true);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          domain: result.domain,
          notifyMe,
          scan: { score: result.score, gaps: result.gaps },
        }),
      });
      const data = await res.json();
      if (data.ok) setSaved(true);
      else setError("Could not save — try again.");
    } catch {
      setError("Network error saving your email.");
    } finally {
      setSaving(false);
    }
  }

  const statusColor = (s: GapItem["status"]) =>
    s === "ok" ? "text-emerald-700 bg-emerald-50" : s === "partial" ? "text-amber-800 bg-amber-50" : "text-red-700 bg-red-50";

  return (
    <div className="w-full max-w-2xl space-y-8 text-left">
      <form onSubmit={runScan} className="flex flex-col gap-2 sm:flex-row">
        <input
          type="text"
          required
          placeholder="yourstore.com"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          className="h-11 flex-1 border border-neutral-200 px-4 text-sm focus:border-neutral-900 focus:outline-none"
        />
        <button
          type="submit"
          disabled={loading}
          className="inline-flex h-11 items-center justify-center gap-2 bg-neutral-900 px-6 text-sm text-white hover:bg-neutral-800 disabled:opacity-50"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
          Scan my site
        </button>
      </form>

      {error && (
        <p className="flex items-center gap-2 text-sm text-red-600">
          <AlertCircle className="h-4 w-4 shrink-0" /> {error}
        </p>
      )}

      {result && (
        <div className="animate-fade-in space-y-6 border border-neutral-200 p-6">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-neutral-100 pb-4">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-widest text-neutral-400">Agent readiness</p>
              <h2 className="text-xl font-medium tracking-tight text-neutral-900">{result.domain}</h2>
              {result.pageTitle && <p className="text-xs text-neutral-500">{result.pageTitle}</p>}
            </div>
            <div className="text-right">
              <p className="text-3xl font-medium tabular-nums tracking-tighter">{result.score}%</p>
              <p className="text-[10px] text-neutral-400">ready for AI agents</p>
            </div>
          </div>

          <p className="text-[10px] leading-relaxed text-neutral-400">
            Scan checks your public homepage plus standard agent paths (/llms.txt, /.well-known/*, robots.txt,
            openapi.json) — read-only, no login. Results are heuristics, not a full crawl.
          </p>

          <ul className="space-y-4">
            {result.gaps.map((gap) => (
              <li key={gap.id} className="space-y-2 border border-neutral-100 bg-neutral-50 p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`px-2 py-0.5 text-[10px] font-medium uppercase ${statusColor(gap.status)}`}>
                    {gap.status}
                  </span>
                  <span className="text-sm font-medium text-neutral-900">{gap.title}</span>
                </div>
                <p className="text-xs leading-relaxed text-neutral-500">
                  <span className="text-neutral-400">Today: </span>
                  {gap.today}
                </p>
                <p className="text-xs leading-relaxed text-neutral-800">
                  <span className="font-medium text-neutral-900">With node.: </span>
                  {gap.withNode}
                </p>
              </li>
            ))}
          </ul>

          {!saved ? (
            <form onSubmit={saveLead} className="space-y-3 border-t border-neutral-100 pt-6">
              <p className="text-sm font-medium text-neutral-900">Get the full report & early access</p>
              <p className="text-xs text-neutral-500">
                Leave your email — we&apos;ll notify you when node. can fix these gaps on your domain.
              </p>
              <div className="flex flex-col gap-2 sm:flex-row">
                <div className="relative flex-1">
                  <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                  <input
                    type="email"
                    required
                    placeholder="you@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="h-11 w-full border border-neutral-200 pl-10 pr-4 text-sm focus:border-neutral-900 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex h-11 items-center justify-center gap-2 bg-neutral-900 px-6 text-sm text-white hover:bg-neutral-800 disabled:opacity-50"
                >
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Notify me"}
                </button>
              </div>
              <label className="flex cursor-pointer items-center gap-2 text-xs text-neutral-600">
                <input
                  type="checkbox"
                  checked={notifyMe}
                  onChange={(e) => setNotifyMe(e.target.checked)}
                  className="h-3.5 w-3.5 border-neutral-300"
                />
                Yes — contact me when agentic exposure is available for {result.domain}
              </label>
            </form>
          ) : (
            <div className="flex items-center gap-2 border-t border-neutral-100 pt-6 text-sm text-emerald-700">
              <Check className="h-4 w-4" /> You&apos;re on the list. We&apos;ll reach out at {email}.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
