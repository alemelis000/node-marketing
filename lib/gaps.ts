export interface GapItem {
  id: string;
  title: string;
  status: "missing" | "partial" | "ok";
  today: string;
  withNode: string;
}

export interface ScanSignals {
  domain: string;
  hasSchemaOrg: boolean;
  schemaTypes: string[];
  hasLlmsTxt: boolean;
  hasUcp: boolean;
  hasAcp: boolean;
  hasOpenGraph: boolean;
  hasCanonical: boolean;
  hasProductSignals: boolean;
  hasBookingSignals: boolean;
  pageTitle: string | null;
}

export function buildGaps(signals: ScanSignals): GapItem[] {
  const gaps: GapItem[] = [
    {
      id: "schema",
      title: "Structured data (Schema.org)",
      status: signals.hasSchemaOrg ? "ok" : "missing",
      today: signals.hasSchemaOrg
        ? `Found ${signals.schemaTypes.slice(0, 4).join(", ") || "JSON-LD"} — may be incomplete for agents.`
        : "Agents and crawlers get no reliable entity graph from your pages.",
      withNode: "node. maps the site and injects live Schema.org + Wikidata anchors on every page.",
    },
    {
      id: "llms",
      title: "llms.txt & agent discovery",
      status: signals.hasLlmsTxt ? "partial" : "missing",
      today: signals.hasLlmsTxt
        ? "llms.txt exists but may not expose checkout, explore, or booking rails."
        : "No machine-readable index telling agents what your site can do.",
      withNode: "Dynamic llms.txt + /.well-known/node with explore, ACP, and booking endpoints.",
    },
    {
      id: "explore",
      title: "Site exploration API",
      status: "missing",
      today: "Agents must scrape HTML blindly — slow, brittle, often blocked.",
      withNode: "GET /api/v1/explore — overview, sections, catalog, search (read-only REST).",
    },
    {
      id: "ucp",
      title: "UCP commerce manifest",
      status: signals.hasUcp ? "ok" : "missing",
      today: signals.hasUcp
        ? "UCP manifest detected on your domain."
        : "No UCP capability declaration for Google/Shopify agentic commerce.",
      withNode: "node. publishes /.well-known/ucp with dev.ucp.shopping.* + REST transports.",
    },
    {
      id: "acp",
      title: "ACP checkout discovery",
      status: signals.hasAcp ? "ok" : "missing",
      today: signals.hasAcp
        ? "ACP discovery found — verify feed + delegated checkout."
        : "ChatGPT and Stripe ACP agents cannot discover your product feed or checkout.",
      withNode: "ACP feed + prepare/complete checkout on your Stripe (delegated payment).",
    },
  ];

  if (signals.hasProductSignals) {
    gaps.push({
      id: "feed",
      title: "Agentic product feed",
      status: signals.hasAcp ? "partial" : "missing",
      today: "Products exist on the site but may not be in an agent-indexable feed.",
      withNode: "GET /api/v1/feed — catalog structured for ChatGPT Commerce and similar agents.",
    });
  }

  if (signals.hasBookingSignals) {
    gaps.push({
      id: "booking",
      title: "Calendar booking for agents",
      status: "missing",
      today: "Booking widgets are human-only — agents cannot reserve slots via API.",
      withNode: "POST /api/v1/booking on your Google Calendar or Calendly (OAuth, not ACP).",
    });
  }

  gaps.push({
    id: "observe",
    title: "AI traffic observability",
    status: "missing",
    today: "You cannot see which AI agents visit, cite, or attempt actions on your site.",
    withNode: "Proxy + beacon logs agent traffic; dashboard shows citations and usage.",
  });

  return gaps;
}

export function scoreReadiness(gaps: GapItem[]): number {
  const weights = { missing: 0, partial: 0.5, ok: 1 };
  const sum = gaps.reduce((a, g) => a + weights[g.status], 0);
  return Math.round((sum / gaps.length) * 100);
}
