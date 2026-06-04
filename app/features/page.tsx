import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Bot,
  FileText,
  Gauge,
  Layers3,
  Sparkles,
  UploadCloud,
  Wand2,
} from "lucide-react";

const unlockedFeatures = [
  {
    icon: Bot,
    title: "Better AI model access",
    body: "Use the stronger generation path for deeper architecture answers, clearer docs, and more reliable code reasoning.",
  },
  {
    icon: Gauge,
    title: "Faster responses",
    body: "Pro requests get priority capacity so long prompts, diagrams, and documentation jobs move faster.",
  },
  {
    icon: FileText,
    title: "Longer documentation",
    body: "Generate fuller handover docs, README drafts, API notes, and implementation plans without the free-plan limits.",
  },
  {
    icon: Layers3,
    title: "Templates unlocked",
    body: "Upload and reuse team-ready templates for repeatable project docs, specs, and delivery workflows.",
  },
  {
    icon: UploadCloud,
    title: "File uploads",
    body: "Bring more source material into the workspace so Rainfall can work from your actual project context.",
  },
  {
    icon: Wand2,
    title: "Advanced exports",
    body: "Prepare cleaner outputs for sharing, client handoff, team review, and polished engineering documentation.",
  },
];

const limits = [
  ["AI token window", "100,000 tokens"],
  ["Template uploads", "Unlocked"],
  ["Advanced exports", "Unlocked"],
  ["Custom branding", "Unlocked"],
  ["Project limits", "Expanded"],
];

export default function FeaturesPage() {
  return (
    <main className="min-h-screen bg-[#05070b] text-white">
      <section className="border-b border-white/10 px-5 py-16 sm:px-10">
        <div className="mx-auto max-w-6xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/10 px-3.5 py-1.5 text-xs font-medium text-cyan-100">
            <Sparkles className="size-3.5" />
            Rainfall Pro unlocked
          </div>

          <div className="mt-8 grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
            <div>
              <h1 className="max-w-3xl text-4xl font-semibold tracking-tight text-white sm:text-5xl">
                Your workspace now has the full Pro toolkit.
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-7 text-white/55">
                Pro unlocks better model access, faster generations, reusable templates,
                larger documentation workflows, and richer exports across Docs and Visualize.
              </p>
            </div>

            <div className="rounded-lg border border-white/10 bg-white/[0.04] p-5">
              <div className="flex items-center gap-3">
                <BadgeCheck className="size-5 text-emerald-300" />
                <div>
                  <p className="text-sm font-semibold text-white">Pro plan active</p>
                  <p className="mt-1 text-xs text-white/45">Billing and access are verified.</p>
                </div>
              </div>
              <div className="mt-5 grid gap-2">
                {limits.map(([label, value]) => (
                  <div
                    key={label}
                    className="flex items-center justify-between rounded-md border border-white/8 bg-black/20 px-3 py-2 text-sm"
                  >
                    <span className="text-white/50">{label}</span>
                    <span className="font-medium text-white">{value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="px-5 py-14 sm:px-10">
        <div className="mx-auto grid max-w-6xl gap-4 md:grid-cols-2 xl:grid-cols-3">
          {unlockedFeatures.map(({ icon: Icon, title, body }) => (
            <article
              key={title}
              className="rounded-lg border border-white/10 bg-white/[0.035] p-5 transition hover:border-cyan-300/25 hover:bg-cyan-300/[0.06]"
            >
              <span className="inline-flex size-10 items-center justify-center rounded-lg border border-cyan-300/20 bg-cyan-300/10 text-cyan-200">
                <Icon className="size-5" />
              </span>
              <h2 className="mt-5 text-base font-semibold text-white">{title}</h2>
              <p className="mt-2 text-sm leading-6 text-white/48">{body}</p>
            </article>
          ))}
        </div>

        <div className="mx-auto mt-10 flex max-w-6xl flex-col gap-3 border-t border-white/10 pt-8 sm:flex-row">
          <Link
            href="/dashboard"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-white px-5 text-sm font-semibold text-[#05070b] transition hover:bg-white/90"
          >
            Open workspace
            <ArrowRight className="size-4" />
          </Link>
          <Link
            href="/membership"
            className="inline-flex h-11 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] px-5 text-sm font-medium text-white/70 transition hover:bg-white/[0.07] hover:text-white"
          >
            View membership
          </Link>
        </div>
      </section>
    </main>
  );
}
