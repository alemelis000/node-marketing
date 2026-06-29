import type { ScanSignals } from "./gaps";

const FETCH_TIMEOUT = 12_000;
const AGENT_TYPES = new Set([
  "Organization",
  "LocalBusiness",
  "Store",
  "Product",
  "Offer",
  "Service",
  "Restaurant",
  "Hotel",
  "WebSite",
]);

const AI_BOTS = [
  "GPTBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-Web",
  "PerplexityBot",
  "Google-Extended",
  "Bytespider",
  "CCBot",
];

async function fetchText(url: string): Promise<string | null> {
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), FETCH_TIMEOUT);
    const res = await fetch(url, {
      signal: ctrl.signal,
      headers: {
        "User-Agent": "node-marketing-scan/1.0",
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

async function fetchJson(url: string): Promise<Record<string, unknown> | null> {
  const raw = await fetchText(url);
  if (!raw) return null;
  try {
    const json = JSON.parse(raw) as unknown;
    return json && typeof json === "object" && !Array.isArray(json)
      ? (json as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}

function extractSchemaTypes(html: string): string[] {
  const types = new Set<string>();

  for (const block of html.match(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi) ?? []) {
    const inner = block.replace(/<script[^>]*>/i, "").replace(/<\/script>/i, "").trim();
    try {
      collectJsonLdTypes(JSON.parse(inner), types);
    } catch {
      /* ignore malformed blocks */
    }
  }

  const re = /"@type"\s*:\s*"([^"]+)"/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html))) types.add(m[1]);
  const re2 = /"@type"\s*:\s*\[\s*"([^"]+)"/g;
  while ((m = re2.exec(html))) types.add(m[1]);

  return [...types];
}

function collectJsonLdTypes(node: unknown, types: Set<string>): void {
  if (!node || typeof node !== "object") return;
  if (Array.isArray(node)) {
    for (const item of node) collectJsonLdTypes(item, types);
    return;
  }
  const obj = node as Record<string, unknown>;
  const t = obj["@type"];
  if (typeof t === "string") types.add(t);
  if (Array.isArray(t)) {
    for (const item of t) {
      if (typeof item === "string") types.add(item);
    }
  }
  for (const value of Object.values(obj)) {
    if (value && typeof value === "object") collectJsonLdTypes(value, types);
  }
}

function hasRichSchema(types: string[]): boolean {
  return types.some((t) => AGENT_TYPES.has(t));
}

function hasBookingSignals(html: string): boolean {
  return /calendly|book\s+(a\s+)?(call|demo|appointment)|prenota|prenotazione|schedule/i.test(html);
}

function hasCalendlyLink(html: string): boolean {
  return /https?:\/\/(?:www\.)?calendly\.com\/[^\s"'<>]+/i.test(html);
}

function hasProductSignals(html: string): boolean {
  return /add\s+to\s+cart|checkout|€|\$|product|shop|buy\s+now|carrello|acquista/i.test(html);
}

function llmsSignals(text: string | null) {
  if (!text || text.length < 20) {
    return { hasLlmsTxt: false, mentionsExplore: false, mentionsCheckout: false, mentionsBooking: false };
  }
  const lower = text.toLowerCase();
  return {
    hasLlmsTxt: true,
    mentionsExplore: /explore|catalog|sections|openapi|api\/v1/.test(lower),
    mentionsCheckout: /checkout|acp|ucp|commerce|feed/.test(lower),
    mentionsBooking: /book(ing)?|calendar|calendly|appointment|prenot/.test(lower),
  };
}

function robotsAllowsAiBots(text: string | null): boolean | null {
  if (!text) return null;
  const blocks = text.split(/\n\s*User-agent:\s*/i).slice(1);
  if (blocks.length === 0) return true;

  let wildcardDisallowAll = false;
  const disallowed = new Set<string>();

  for (const block of blocks) {
    const lines = block.split("\n");
    const agent = lines[0]?.trim().split(/\s+/)[0] ?? "";
    const rules = lines.slice(1);
    const disallowAll = rules.some((l) => /^\s*Disallow:\s*\/\s*$/i.test(l));
    if (agent === "*" && disallowAll) wildcardDisallowAll = true;
    if (AI_BOTS.includes(agent) && disallowAll) disallowed.add(agent);
  }

  if (wildcardDisallowAll) return false;
  if (disallowed.size === 0) return true;
  return disallowed.size < AI_BOTS.length ? null : false;
}

async function probeWellKnown(
  domain: string,
  path: string,
  versionField: string
): Promise<{ ok: boolean; host: "main" | "agents" | null; json: Record<string, unknown> | null }> {
  for (const host of [`agents.${domain}`, domain] as const) {
    const json = await fetchJson(`https://${host}/${path}`);
    if (json && versionField in json) {
      return { ok: true, host: host === domain ? "main" : "agents", json };
    }
  }
  return { ok: false, host: null, json: null };
}

function manifestHasExplore(node: Record<string, unknown> | null): boolean {
  if (!node) return false;
  const raw = JSON.stringify(node).toLowerCase();
  return /explore|openapi|catalog|sections/.test(raw);
}

function manifestHasFeed(acp: Record<string, unknown> | null): boolean {
  if (!acp) return false;
  const raw = JSON.stringify(acp).toLowerCase();
  return /feed|product|catalog|checkout/.test(raw);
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
  const homeHtml = await fetchText(base);
  if (!homeHtml) return null;

  const [llmsRaw, robotsRaw, sitemapHead, ucp, acp, nodeDisc, openApi] = await Promise.all([
    fetchText(`${base}/llms.txt`),
    fetchText(`${base}/robots.txt`),
    fetchText(`${base}/sitemap.xml`),
    probeWellKnown(domain, ".well-known/ucp", "ucp_version"),
    probeWellKnown(domain, ".well-known/acp", "acp_version"),
    probeWellKnown(domain, ".well-known/node", "node_discovery_version"),
    fetchJson(`${base}/openapi.json`),
  ]);

  const schemaTypes = extractSchemaTypes(homeHtml);
  const titleMatch = homeHtml.match(/<title[^>]*>([^<]+)<\/title>/i);
  const llms = llmsSignals(llmsRaw);
  const hasOpenApi = Boolean(openApi && "openapi" in openApi);
  const hasExploreApi =
    hasOpenApi ||
    manifestHasExplore(nodeDisc.json) ||
    llms.mentionsExplore;

  return {
    domain,
    pageTitle: titleMatch?.[1]?.trim() ?? null,
    hasSchemaOrg: schemaTypes.length > 0 || /application\/ld\+json/i.test(homeHtml),
    schemaTypes,
    hasRichSchema: hasRichSchema(schemaTypes),
    ...llms,
    hasUcp: ucp.ok,
    ucpHost: ucp.host,
    hasAcp: acp.ok,
    acpHost: acp.host,
    hasNodeDiscovery: nodeDisc.ok,
    nodeDiscoveryHost: nodeDisc.host,
    hasOpenApi,
    hasExploreApi,
    acpHasFeedHints: manifestHasFeed(acp.json),
    hasOpenGraph: /property=["']og:/i.test(homeHtml),
    hasCanonical: /<link[^>]+rel=["']canonical["']/i.test(homeHtml),
    hasProductSignals: hasProductSignals(homeHtml),
    hasBookingSignals: hasBookingSignals(homeHtml),
    hasCalendlyLink: hasCalendlyLink(homeHtml),
    robotsAllowsAiBots: robotsAllowsAiBots(robotsRaw),
    hasSitemap: Boolean(sitemapHead && /<urlset/i.test(sitemapHead)),
  };
}
