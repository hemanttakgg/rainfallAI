import Link from "next/link";
import { ArrowRight, FileText, Mail, ShieldCheck } from "lucide-react";

type PolicySection = {
  title: string;
  body: string[];
};

type PolicyPageProps = {
  eyebrow: string;
  title: string;
  intro: string;
  updated: string;
  summary: string[];
  sections: PolicySection[];
};

export function PolicyPage({ eyebrow, title, intro, updated, summary, sections }: PolicyPageProps) {
  return (
    <main className="min-h-screen bg-[#040609] text-white antialiased">
      <section className="relative overflow-hidden border-b border-white/[0.08] px-5 py-16 sm:px-8 sm:py-20">
        <div className="rainfall-grid absolute inset-0 opacity-45" aria-hidden />
        <div
          aria-hidden
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(4,6,9,0.78), #040609 94%), radial-gradient(ellipse at 18% 0%, rgba(14,165,233,0.14), transparent 44%), radial-gradient(ellipse at 82% 8%, rgba(16,185,129,0.09), transparent 42%)",
          }}
        />

        <div className="relative mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.92fr_1.08fr] lg:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-lg border border-cyan-300/18 bg-cyan-300/[0.08] px-3 py-2 text-xs font-medium text-cyan-100">
              <FileText className="size-3.5" />
              {eyebrow}
            </div>
            <h1 className="mt-7 max-w-3xl text-4xl font-semibold leading-[1.06] text-white sm:text-6xl">
              {title}
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-8 text-white/56 sm:text-lg">{intro}</p>
            <p className="mt-5 text-sm text-white/38">Last updated: {updated}</p>
          </div>

          <div className="rainfall-edge-glow overflow-hidden rounded-lg border border-white/[0.10] bg-[#080c12]/95">
            <div className="flex h-11 items-center gap-2 border-b border-white/[0.08] bg-white/[0.035] px-4">
              <span className="size-2.5 rounded-full bg-rose-300/80" />
              <span className="size-2.5 rounded-full bg-amber-300/80" />
              <span className="size-2.5 rounded-full bg-emerald-300/80" />
              <span className="ml-3 text-xs text-white/38">Policy summary</span>
            </div>
            <div className="grid gap-3 p-5">
              {summary.map((item) => (
                <div key={item} className="flex gap-3 border-l border-cyan-300/24 bg-white/[0.025] px-4 py-3 text-sm leading-6 text-white/56">
                  <ShieldCheck className="mt-0.5 size-4 shrink-0 text-cyan-100" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="px-5 py-16 sm:px-8 sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.3fr_0.7fr] lg:items-start">
          <aside className="border-y border-white/[0.08] py-6 lg:sticky lg:top-28">
            <p className="text-xs font-semibold uppercase text-cyan-200/62">Need help?</p>
            <p className="mt-3 text-sm leading-6 text-white/50">
              For account, billing, privacy, or policy questions, contact Rainfall support.
            </p>
            <div className="mt-5 flex flex-col gap-3">
              <Link
                href="/report-issue"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-cyan-200/24 bg-cyan-200/[0.08] px-4 text-sm font-semibold text-cyan-50 transition hover:border-cyan-100/36 hover:bg-cyan-200/[0.12]"
              >
                Report an issue
                <ArrowRight className="size-4" />
              </Link>
              <Link
                href="mailto:support@rainfallai.in"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-white/[0.09] bg-white/[0.025] px-4 text-sm font-semibold text-white/58 transition hover:border-white/[0.14] hover:bg-white/[0.05] hover:text-white/82"
              >
                Email support
                <Mail className="size-4" />
              </Link>
            </div>
          </aside>

          <div className="divide-y divide-white/[0.08] overflow-hidden rounded-lg border border-white/[0.09] bg-white/[0.032]">
            {sections.map((section) => (
              <article key={section.title} className="px-5 py-6 sm:px-7">
                <h2 className="text-lg font-semibold text-white">{section.title}</h2>
                <div className="mt-4 space-y-4">
                  {section.body.map((paragraph) => (
                    <p key={paragraph} className="text-sm leading-7 text-white/52">
                      {paragraph}
                    </p>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
