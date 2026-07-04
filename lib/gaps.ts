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
  if (host === "agents") return " (on agents.yourdomain.com)";
  if (host === "main") return " (on your main domain)";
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
      title: "Business info for AI",
      status: schemaStatus,
      today: !signals.hasSchemaOrg
        ? "No structured business data on the homepage — AI may guess wrong or skip you."
        : signals.hasRichSchema
          ? `Good start: we found ${signals.schemaTypes.slice(0, 5).join(", ")}.`
          : `Only basic page info (${signals.schemaTypes.slice(0, 3).join(", ") || "WebPage"}) — products and services may be hard to find.`,
      withNode: "We map your site and keep name, products, and prices accurate on every page.",
    },
    {
      id: "llms",
      title: "AI discovery file (llms.txt)",
      status: llmsStatus,
      today: !signals.hasLlmsTxt
        ? "No llms.txt — many AI tools have no simple index of what your site offers."
        : signals.mentionsExplore && signals.mentionsCheckout
          ? "llms.txt mentions shopping and site exploration."
          : "llms.txt exists but doesn't clearly explain checkout or booking.",
      withNode: "Auto-generated guide for AI: what you sell, how to browse, how to pay or book.",
    },
    {
      id: "explore",
      title: "Browse your site without scraping",
      status: exploreStatus,
      today: signals.hasOpenApi
        ? "An API description exists — AI can read your catalog without parsing HTML."
        : signals.hasNodeDiscovery
          ? `A node. discovery file is live${hostNote(signals.nodeDiscoveryHost)}.`
          : signals.hasExploreApi
            ? "Hints of an API, but nothing we could verify end-to-end."
            : "No browse API — AI must read HTML page by page (slow and often blocked).",
      withNode: "Search products, list pages, and read your catalog through a simple API.",
    },
    {
      id: "ucp",
      title: "Google-style AI shopping hooks",
      status: ucpStatus,
      today: signals.hasUcp
        ? `Shopping manifest found${hostNote(signals.ucpHost)}.`
        : "Missing — Google and partner AI shopping may not know what you sell.",
      withNode: "We publish the standard shopping manifest so AI commerce can find you.",
    },
    {
      id: "acp",
      title: "ChatGPT / Stripe checkout hooks",
      status: acpStatus,
      today: signals.hasAcp
        ? `Checkout manifest found${hostNote(signals.acpHost)}${signals.acpHasFeedHints ? " with product hints." : " — check that products and payment are wired up."}`
        : "Missing — ChatGPT shopping may not be able to checkout on your site.",
      withNode: "Product feed + checkout on your Stripe account (you keep the money).",
    },
  ];

  if (signals.hasProductSignals) {
    gaps.push({
      id: "feed",
      title: "Product list for AI",
      status: signals.hasAcp && signals.acpHasFeedHints ? "partial" : signals.hasAcp ? "partial" : "missing",
      today: signals.hasAcp && signals.acpHasFeedHints
        ? "Checkout manifest mentions products — partial coverage."
        : "You sell online but we didn't find a product feed AI can use.",
      withNode: "Live product catalog formatted for AI shopping assistants.",
    });
  }

  if (signals.hasBookingSignals || signals.hasCalendlyLink) {
    gaps.push({
      id: "booking",
      title: "Book appointments via AI",
      status: signals.hasCalendlyLink ? "partial" : "missing",
      today: signals.hasCalendlyLink
        ? "Calendly (or similar) works for humans — AI can't book slots yet."
        : "Booking pages exist but AI can't reserve a time automatically.",
      withNode: "Bookings land on your Google Calendar or Calendly.",
    });
  }

  const observeStatus: GapItem["status"] =
    signals.robotsAllowsAiBots === false ? "partial" : "missing";

  gaps.push({
    id: "observe",
    title: "See who visits from AI",
    status: observeStatus,
    today:
      signals.robotsAllowsAiBots === false
        ? "robots.txt blocks some AI crawlers — you may never know they tried."
        : signals.robotsAllowsAiBots === null
          ? "Unclear robots rules for AI bots."
          : "No tracking — you can't see when ChatGPT or Perplexity read your site.",
    withNode: "Dashboard: which AI visited, when, and how often you're mentioned.",
  });

  if (signals.hasSitemap) {
    gaps.push({
      id: "crawl",
      title: "Basic SEO for crawlers",
      status: signals.hasCanonical && signals.hasOpenGraph ? "ok" : "partial",
      today:
        signals.hasCanonical && signals.hasOpenGraph
          ? "Sitemap, canonical URLs, and social previews look good."
          : "Sitemap found — add canonical tags and social previews for richer AI snippets.",
      withNode: "Plus structured data so AI doesn't rely on HTML alone.",
    });
  }

  return gaps;
}

export function scoreReadiness(gaps: GapItem[]): number {
  const weights = { missing: 0, partial: 0.5, ok: 1 };
  const sum = gaps.reduce((a, g) => a + weights[g.status], 0);
  return Math.round((sum / gaps.length) * 100);
}
