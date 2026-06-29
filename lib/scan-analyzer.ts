import type { ScanSignals } from "./gaps";

const FETCH_TIMEOUT = 12_000;

async function fetchText(url: string): Promise<string | null> {
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), FETCH_TIMEOUT);
    const res = await fetch(url, {
      signal: ctrl.signal,
      headers: {
        "User-Agent": "node-marketing-scan/1.0 (+https://node.xyz)",
        Accept: "text/html,application/json,text/plain,*/*",
      },
      redirect: "follow",
    });
    clearTimeout(t);
    if (!res.ok) return null;
    return await res.text();
  } catch {
    return null;
  }
}

function extractSchemaTypes(html: string): string[] {
  const types = new Set<string>();
  const re = /"@type"\s*:\s*"([^"]+)"/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html))) types.add(m[1]);
  const re2 = /"@type"\s*:\s*\[\s*"([^"]+)"/g;
  while ((m = re2.exec(html))) types.add(m[1]);
  return [...types];
}

function hasBookingSignals(html: string): boolean {
  return /calendly|book\s+(a\s+)?(call|demo|appointment)|prenota|prenotazione|schedule/i.test(html);
}

function hasProductSignals(html: string): boolean {
  return /add\s+to\s+cart|checkout|€|\$|product|shop|buy\s+now|carrello|acquista/i.test(html);
}

export function normalizeDomain(input: string): string | null {
  let host = input.trim().toLowerCase();
  if (host.includes("://")) {
    try {
      host = new URL(host).host;
    } catch {
      return null;
    }
  }
  host = host.split("/")[0].split(":")[0].replace(/^www\./, "");
  if (!/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(host)) return null;
  return host;
}

export async function analyzeSite(urlInput: string): Promise<ScanSignals | null> {
  const domain = normalizeDomain(urlInput);
  if (!domain) return null;

  const base = `https://${domain}`;
  const [homeHtml, llms, ucpRaw, acpRaw] = await Promise.all([
    fetchText(base),
    fetchText(`${base}/llms.txt`),
    fetchText(`${base}/.well-known/ucp`),
    fetchText(`${base}/.well-known/acp`),
  ]);

  if (!homeHtml) return null;

  const schemaTypes = extractSchemaTypes(homeHtml);
  const titleMatch = homeHtml.match(/<title[^>]*>([^<]+)<\/title>/i);

  return {
    domain,
    hasSchemaOrg: schemaTypes.length > 0 || /application\/ld\+json/i.test(homeHtml),
    schemaTypes,
    hasLlmsTxt: Boolean(llms && llms.length > 20),
    hasUcp: Boolean(ucpRaw && ucpRaw.includes("ucp_version")),
    hasAcp: Boolean(acpRaw && acpRaw.includes("acp_version")),
    hasOpenGraph: /property=["']og:/i.test(homeHtml),
    hasCanonical: /<link[^>]+rel=["']canonical["']/i.test(homeHtml),
    hasProductSignals: hasProductSignals(homeHtml),
    hasBookingSignals: hasBookingSignals(homeHtml),
    pageTitle: titleMatch?.[1]?.trim() ?? null,
  };
}
