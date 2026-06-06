import Link from "next/link";
import { ArrowRight, Check, Gauge, ShieldCheck, Sparkles, Upload, Users } from "lucide-react";

import UpgradeButton from "../components/UpgradeButton";
import { Footer } from "../components/Footer";
import { PromoCodeForm } from "../components/PromoCodeForm";

const plans = [
  {
    name: "Free",
    price: "$0",
    period: "",
    note: "For trying Rainfall with chat, docs, visuals, and a starter workspace.",
    cta: "Start free",
    href: "/signup",
    highlighted: false,
    features: [
      "Lower generation limit",
      "AI chat, docs, and visual mode",
      "Connected app preview",
      "Markdown export",
      "Up to 3 projects",
    ],
  },
  {
    name: "Pro",
    price: "INR 2,900",
    period: "/mo",
    note: "For builders using Rainfall as a daily documentation and CRM handover workspace.",
    cta: "Go Pro",
    highlighted: true,
    badge: "Most popular",
    features: [
      "Higher generation limit",
      "Full CRM documentation generation",
      "File uploads for docs and code",
      "Saved template uploads",
      "Connected app scans",
    ],
  },
  {
    name: "Pro Yearly",
    price: "INR 29,000",
    period: "/yr",
    note: "The same Pro workspace with yearly billing.",
    cta: "Go Yearly",
    highlighted: false,
    badge: "Best value",
    features: [
      "Everything in Pro monthly",
      "Higher generation limit",
      "Uploads, templates, and connected app scans",
      "Full CRM documentation generation",
      "Save compared with monthly billing",
    ],
  },
];

const benefits = [
  {
    icon: Gauge,
    title: "Higher generation limits",
    body: "Pro gives more room for long docs, connected-app snapshots, and bigger technical context.",
  },
  {
    icon: Upload,
    title: "Uploads and templates",
    body: "Bring files into docs mode and reuse saved templates for repeatable client or internal documentation.",
  },
  {
    icon: ShieldCheck,
    title: "Secure integrations",
    body: "Zoho CRM tokens stay encrypted server-side, and disconnect removes stored CRM snapshots.",
  },
  {
    icon: Users,
    title: "Workspace-ready",
    body: "File uploads, saved templates, connected-app scans, and CRM documentation workflows for serious usage.",
  },
];

const faqs = [
  {
    q: "Can I use Rainfall without paying?",
    a: "Yes. Free includes chat, docs, visual mode, Markdown export, and a lower generation limit.",
  },
  {
    q: "What does Pro unlock?",
    a: "Pro raises your generation limit and unlocks uploads, saved templates, connected-app scans, and full CRM documentation workflows.",
  },
  {
    q: "Can I connect Zoho CRM on Free?",
    a: "Free can preview connected-app workflows. Pro is required for CRM connection, scans, and full CRM documentation generation.",
  },
  {
    q: "Do I need to create my own Zoho app?",
    a: "No. Users only click Connect CRM. The Zoho client configuration is managed by Rainfall on the server.",
  },
];

export default function MembershipPage() {
  return (
    <main className="min-h-screen bg-[#040609] text-white antialiased">
      <section className="border-b border-white/[0.06] px-5 py-12 sm:px-10">
        <div className="mx-auto max-w-7xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/30">Membership</p>
          <div className="mt-4 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h1 className="max-w-3xl text-3xl font-semibold tracking-tight text-white sm:text-5xl">
                Choose the Rainfall plan that fits your workspace.
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-6 text-white/45 sm:text-base">
                Start free, then upgrade when you need file uploads, saved templates, connected-app scans, and larger CRM documentation runs.
              </p>
            </div>
            <Link
              href="/signup"
              className="inline-flex h-11 w-fit items-center gap-2 rounded-lg bg-white px-5 text-sm font-semibold text-[#040609] transition hover:bg-white/90"
            >
              Start free
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </section>

      <section id="plans" className="px-5 py-14 sm:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-4 lg:grid-cols-3">
            {plans.map((plan) => (
              <article
                key={plan.name}
                className={`relative rounded-lg border p-6 transition ${
                  plan.highlighted
                    ? "border-cyan-300/30 bg-cyan-300/[0.07] shadow-2xl shadow-cyan-950/20"
                    : "border-white/[0.08] bg-white/[0.03] hover:border-white/[0.14]"
                }`}
              >
                {plan.badge && (
                  <span className="absolute -top-3 left-5 rounded-full border border-cyan-300/25 bg-cyan-300/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-cyan-100">
                    {plan.badge}
                  </span>
                )}

                <h2 className="text-base font-semibold text-white">{plan.name}</h2>
                <p className="mt-2 min-h-[4.5rem] text-sm leading-6 text-white/45">{plan.note}</p>

                <div className="mt-5 flex items-baseline gap-1">
                  <span className="text-4xl font-semibold tracking-tight text-white">{plan.price}</span>
                  {plan.period && <span className="text-sm text-white/35">{plan.period}</span>}
                </div>

                {plan.name === "Pro" ? (
                  <>
                    <UpgradeButton />
                    <PromoCodeForm />
                  </>
                ) : plan.name === "Pro Yearly" ? (
                  <UpgradeButton interval="year" label={plan.cta} />
                ) : (
                  <Link
                    href={plan.href || "/signup"}
                    className="mt-6 inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/[0.05] text-sm font-semibold text-white transition hover:bg-white/[0.09]"
                  >
                    {plan.cta}
                    <ArrowRight className="size-4" />
                  </Link>
                )}

                <ul className="mt-7 space-y-3">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-3 text-sm">
                      <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full bg-emerald-400/12 text-emerald-300">
                        <Check className="size-2.5" strokeWidth={3} />
                      </span>
                      <span className="text-white/58">{feature}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-white/[0.06] bg-white/[0.015] px-5 py-14 sm:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 flex items-center gap-3">
            <Sparkles className="size-5 text-cyan-200" />
            <h2 className="text-xl font-semibold text-white">What membership improves</h2>
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {benefits.map(({ icon: Icon, title, body }) => (
              <div key={title} className="rounded-lg border border-white/[0.08] bg-white/[0.03] p-5">
                <Icon className="size-5 text-cyan-200" />
                <h3 className="mt-4 text-sm font-semibold text-white">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-white/45">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="px-5 py-14 sm:px-10">
        <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[20rem_1fr]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/30">FAQ</p>
            <h2 className="mt-3 text-2xl font-semibold text-white">Plan questions</h2>
          </div>
          <div className="divide-y divide-white/[0.06] overflow-hidden rounded-lg border border-white/[0.08] bg-white/[0.03]">
            {faqs.map((item) => (
              <div key={item.q} className="px-5 py-5">
                <p className="text-sm font-semibold text-white">{item.q}</p>
                <p className="mt-2 text-sm leading-6 text-white/45">{item.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
