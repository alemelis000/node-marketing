import { NodeLogo } from "@/components/node-logo";
import { SiteAuditTool } from "@/components/site-audit-tool";

export default function Home() {
  return (
    <div className="min-h-screen bg-white">
      <header className="mx-auto flex max-w-5xl items-center px-6 py-6">
        <NodeLogo markClassName="h-6 w-6" />
      </header>

      <main className="mx-auto flex max-w-5xl flex-col items-center px-6 pb-24 pt-8 md:pt-16">
        <div className="w-full max-w-2xl space-y-8 text-center animate-fade-in">
          <p className="text-xs font-semibold uppercase tracking-widest text-neutral-400">
            Free check for shops and business sites
          </p>
          <h1 className="text-4xl font-medium leading-[1.08] tracking-tighter text-neutral-900 md:text-5xl">
            Is your site ready for ChatGPT and Google AI?
          </h1>
          <p className="mx-auto max-w-lg text-sm leading-relaxed text-neutral-500 md:text-base">
            Paste your domain. We show what AI can read today, what&apos;s missing, and how{" "}
            <span className="text-neutral-900">node.</span> helps you get found — no signup to scan.
          </p>
        </div>

        <div className="mt-12 w-full flex justify-center">
          <SiteAuditTool />
        </div>

        <section className="mt-24 grid w-full max-w-3xl gap-8 border-t border-neutral-100 pt-16 md:grid-cols-3">
          {[
            { n: "01", t: "Scan", d: "We check your homepage and public AI files — free, no account." },
            { n: "02", t: "Gaps", d: "Plain list: business info, products, checkout, booking, visitors." },
            { n: "03", t: "Fix", d: "node. maps your site and turns it on for AI in one line of code." },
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
        node. · free AI readiness scan
      </footer>
    </div>
  );
}
