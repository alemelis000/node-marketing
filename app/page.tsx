import { NodeMark } from "@/components/node-mark";
import { SiteAuditTool } from "@/components/site-audit-tool";

export default function Home() {
  return (
    <div className="min-h-screen bg-white">
      <header className="mx-auto flex max-w-5xl items-center justify-between px-6 py-6">
        <NodeMark />
        <a
          href="https://node.xyz"
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-neutral-500 hover:text-neutral-900"
        >
          Product →
        </a>
      </header>

      <main className="mx-auto flex max-w-5xl flex-col items-center px-6 pb-24 pt-8 md:pt-16">
        <div className="w-full max-w-2xl space-y-8 text-center animate-fade-in">
          <p className="text-xs font-semibold uppercase tracking-widest text-neutral-400">
            Agentic exposure for merchant sites
          </p>
          <h1 className="text-4xl font-medium leading-[1.08] tracking-tighter text-neutral-900 md:text-5xl">
            What can AI agents actually do on your site today?
          </h1>
          <p className="mx-auto max-w-lg text-sm leading-relaxed text-neutral-500 md:text-base">
            Paste your domain. We scan Schema.org, UCP, ACP, exploration APIs, and booking — then show
            what&apos;s missing and how <span className="text-neutral-900">node.</span> fixes it.
          </p>
        </div>

        <div className="mt-12 w-full flex justify-center">
          <SiteAuditTool />
        </div>

        <section className="mt-24 grid w-full max-w-3xl gap-8 border-t border-neutral-100 pt-16 md:grid-cols-3">
          {[
            { n: "01", t: "Scan", d: "Read-only check of what agents see — no signup required." },
            { n: "02", t: "Gaps", d: "Concrete list: schema, feed, checkout, calendar booking." },
            { n: "03", t: "Fix", d: "node. maps your site and exposes standard REST + UCP/ACP." },
          ].map((s) => (
            <div key={s.n} className="space-y-2">
              <p className="font-mono text-[10px] text-neutral-400">{s.n}</p>
              <p className="text-sm font-medium tracking-tight">{s.t}</p>
              <p className="text-xs leading-relaxed text-neutral-500">{s.d}</p>
            </div>
          ))}
        </section>
      </main>

      <footer className="border-t border-neutral-100 py-8 text-center text-[10px] text-neutral-400">
        node. marketing — independent from the product app ·{" "}
        <a href="https://github.com/alemelis000/node-marketing" className="underline hover:text-neutral-600">
          source
        </a>
      </footer>
    </div>
  );
}
