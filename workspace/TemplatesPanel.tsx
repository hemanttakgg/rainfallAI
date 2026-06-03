"use client";

import Link from "next/link";
import { FileUp, Lock, Sparkles } from "lucide-react";

import { Button, buttonVariants } from "@/components/ui/button";
import { useEntitlements } from "@/hooks/use-entitlements";
import { cn } from "@/lib/utils";

function formatResetTime(value?: string) {
  if (!value) return "soon";
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export function TemplatesPanel() {
  const { canUploadTemplates, tokenUsage, snapshot, loading } = useEntitlements();

  return (
    <div className="flex h-full items-center justify-center bg-[#080a10] p-6 text-white">
      <div className="w-full max-w-2xl rounded-lg border border-white/10 bg-white/[0.03] p-6">
        <div className="flex items-start gap-4">
          <div className="grid size-11 shrink-0 place-items-center rounded-lg border border-cyan-300/20 bg-cyan-300/10">
            {canUploadTemplates ? <FileUp className="size-5 text-cyan-200" /> : <Lock className="size-5 text-cyan-200" />}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-white/32">
              Template folder
            </p>
            <h2 className="mt-2 text-lg font-semibold text-white">
              {canUploadTemplates ? "Upload templates" : "Upgrade to access template uploads"}
            </h2>
            <p className="mt-2 text-sm leading-6 text-white/48">
              {canUploadTemplates
                ? "Your Pro plan unlocks reusable templates for documentation inputs and future workflow assets."
                : "Template folder uploads are a Pro feature. Free users can still paste source manually until their token limit is used."}
            </p>

            <div className="mt-5 rounded-lg border border-white/10 bg-black/20 p-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-white">AI token window</p>
                  <p className="mt-1 text-xs text-white/42">
                    {loading || !tokenUsage
                      ? "Loading quota..."
                      : `${tokenUsage.remaining.toLocaleString()} of ${tokenUsage.limit.toLocaleString()} tokens remaining. Resets ${formatResetTime(tokenUsage.resetsAt)}.`}
                  </p>
                </div>
                <span className="rounded-md border border-white/10 px-2.5 py-1 text-xs text-white/55">
                  {snapshot?.plan.name ?? "Plan"}
                </span>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-3">
              {canUploadTemplates ? (
                <Button type="button" variant="secondary">
                  <FileUp className="size-4" />
                  Upload template
                </Button>
              ) : (
                <Link href="/membership" className={cn(buttonVariants(), "gap-2")}>
                  <Sparkles className="size-4" />
                  Upgrade to Pro
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
