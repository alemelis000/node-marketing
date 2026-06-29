export interface GapItem {
  id: string;
  title: string;
  status: "missing" | "partial" | "ok";
  today: string;
  withNode: string;
}

export interface ScanSignals {
  domain: string;
  pageTitle: string | null;
  hasSchemaOrg: boolean;
  schemaTypes: string[];
  hasRichSchema: boolean;
  hasLlmsTxt: boolean;
  mentionsExplore: boolean;
  mentionsCheckout: boolean;
  mentionsBooking: boolean;
  hasUcp: boolean;
  ucpHost: "main" | "agents" | null;
  hasAcp: boolean;
  acpHost: "main" | "agents" | null;
  hasNodeDiscovery: boolean;
  nodeDiscoveryHost: "main" | "agents" | null;
  hasOpenApi: boolean;
  hasExploreApi: boolean;
  acpHasFeedHints: boolean;
  hasOpenGraph: boolean;
  hasCanonical: boolean;
  hasProductSignals: boolean;
  hasBookingSignals: boolean;
  hasCalendlyLink: boolean;
  robotsAllowsAiBots: boolean | null;
  hasSitemap: boolean;
}

function hostNote(host: "main" | "agents" | null): string {
  if (host === "agents") return " (on agents subdomain)";
  if (host === "main") return " (on apex/www)";
  return "";
}

export function buildGaps(signals: ScanSignals): GapItem[] {
  const schemaStatus: GapItem["status"] = !signals.hasSchemaOrg
    ? "missing"
    : signals.hasRichSchema
      ? "ok"
      : "partial";

  const llmsStatus: GapItem["status"] = !signals.hasLlmsTxt
    ? "missing"
    : signals.mentionsExplore && signals.mentionsCheckout
      ? "ok"
      : "partial";

  const exploreStatus: GapItem["status"] = signals.hasExploreApi
    ? signals.hasOpenApi || signals.hasNodeDiscovery
      ? "ok"
      : "partial"
    : "missing";

  const ucpStatus: GapItem["status"] = signals.hasUcp ? "ok" : "missing";
  const acpStatus: GapItem["status"] = signals.hasAcp ? "ok" : "missing";

  const gaps: GapItem[] = [
    {
      id: "schema",
      title: "Structured data (Schema.org)",
      status: schemaStatus,
      today: !signals.hasSchemaOrg
        ? "No JSON-LD detected on the homepage — agents lack a reliable entity graph."
        : signals.hasRichSchema
          ? `Found ${signals.schemaTypes.slice(0, 5).join(", ")} — useful baseline for agents.`
          : `Only basic types (${signals.schemaTypes.slice(0, 3).join(", ") || "WebPage"}) — products/services may be invisible to agents.`,
      withNode: "node. maps the site and injects live Schema.org + Wikidata anchors on every page.",
    },
    {
      id: "llms",
      title: "llms.txt & agent discovery",
      status: llmsStatus,
      today: !signals.hasLlmsTxt
        ? "No /llms.txt — agents have no machine-readable index of what your site can do."
        : signals.mentionsExplore && signals.mentionsCheckout
          ? "llms.txt mentions exploration and commerce rails."
          : "llms.txt exists but does not clearly document explore, checkout, or booking endpoints.",
      withNode: "Dynamic llms.txt + /.well-known/node with explore, ACP, and booking endpoints.",
    },
    {
      id: "explore",
      title: "Site exploration API",
      status: exploreStatus,
      today: signals.hasOpenApi
        ? "OpenAPI spec found — agents can discover read endpoints without HTML scraping."
        : signals.hasNodeDiscovery
          ? `node. discovery manifest detected${hostNote(signals.nodeDiscoveryHost)}.`
          : signals.hasExploreApi
            ? "llms.txt hints at APIs, but no OpenAPI or node discovery manifest was verified."
            : "No OpenAPI or explore manifest — agents must scrape HTML (slow, brittle, often blocked).",
      withNode: "GET /api/v1/explore — overview, sections, catalog, search (read-only REST).",
    },
    {
      id: "ucp",
      title: "UCP commerce manifest",
      status: ucpStatus,
      today: signals.hasUcp
        ? `UCP manifest live${hostNote(signals.ucpHost)}.`
        : "No /.well-known/ucp — Google/Shopify agentic commerce cannot discover capabilities.",
      withNode: "node. publishes /.well-known/ucp with dev.ucp.shopping.* + REST transports.",
    },
    {
      id: "acp",
      title: "ACP checkout discovery",
      status: acpStatus,
      today: signals.hasAcp
        ? `ACP discovery live${hostNote(signals.acpHost)}${signals.acpHasFeedHints ? " with feed/checkout hints." : " — verify product feed + delegated checkout."}`
        : "No /.well-known/acp — ChatGPT/Stripe ACP agents cannot discover feed or checkout.",
      withNode: "ACP feed + prepare/complete checkout on your Stripe (delegated payment).",
    },
  ];

  if (signals.hasProductSignals) {
    gaps.push({
      id: "feed",
      title: "Agentic product feed",
      status: signals.hasAcp && signals.acpHasFeedHints ? "partial" : signals.hasAcp ? "partial" : "missing",
      today: signals.hasAcp && signals.acpHasFeedHints
        ? "ACP manifest references catalog/feed — agents may discover products."
        : "Products appear on the site but no agent-indexable feed was verified.",
      withNode: "GET /api/v1/feed — catalog structured for ChatGPT Commerce and similar agents.",
    });
  }

  if (signals.hasBookingSignals || signals.hasCalendlyLink) {
    gaps.push({
      id: "booking",
      title: "Calendar booking for agents",
      status: signals.hasCalendlyLink ? "partial" : "missing",
      today: signals.hasCalendlyLink
        ? "Calendly (or similar) linked for humans — no agent booking API detected."
        : "Booking UI detected but agents cannot reserve slots via a standard API.",
      withNode: "POST /api/v1/booking on your Google Calendar or Calendly (OAuth, not ACP).",
    });
  }

  const observeStatus: GapItem["status"] =
    signals.robotsAllowsAiBots === false ? "partial" : "missing";

  gaps.push({
    id: "observe",
    title: "AI traffic observability",
    status: observeStatus,
    today:
      signals.robotsAllowsAiBots === false
        ? "robots.txt blocks some AI crawlers — you may miss agent traffic entirely."
        : signals.robotsAllowsAiBots === null
          ? "Mixed robots rules for AI bots — visibility into agent traffic is unlikely."
          : "No beacon or proxy logging — you cannot see which AI agents visit or cite your site.",
    withNode: "Proxy + beacon logs agent traffic; dashboard shows citations and usage.",
  });

  if (signals.hasSitemap) {
    gaps.push({
      id: "crawl",
      title: "Crawlability baseline",
      status: signals.hasCanonical && signals.hasOpenGraph ? "ok" : "partial",
      today:
        signals.hasCanonical && signals.hasOpenGraph
          ? "sitemap.xml, canonical, and Open Graph present — good HTML crawl baseline."
          : "sitemap.xml found — add canonical + Open Graph for richer agent previews.",
      withNode: "node. adds structured surfaces beyond HTML so agents skip blind crawling.",
    });
  }

  return gaps;
}

export function scoreReadiness(gaps: GapItem[]): number {
  const weights = { missing: 0, partial: 0.5, ok: 1 };
  const sum = gaps.reduce((a, g) => a + weights[g.status], 0);
  return Math.round((sum / gaps.length) * 100);
}
