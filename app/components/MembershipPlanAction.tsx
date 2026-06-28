"use client";

import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { useUser } from "@clerk/nextjs";

import { useEntitlements } from "@/hooks/use-entitlements";
import UpgradeButton from "@/app/components/UpgradeButton";
import { PromoCodeForm } from "@/app/components/PromoCodeForm";

type MembershipPlanActionProps = {
  planName: "Free" | "Pro" | "Pro Yearly";
  cta: string;
  href?: string;
};

export function MembershipPlanAction({ planName, cta, href }: MembershipPlanActionProps) {
  const { isLoaded, isSignedIn } = useUser();
  const { snapshot, isPro, loading, error } = useEntitlements({ enabled: Boolean(isLoaded && isSignedIn) });
  const currentPlanCode = snapshot?.plan.code?.toLowerCase();
  const currentBillingInterval = snapshot?.subscription?.billingInterval;
  const planBillingInterval = getPlanBillingInterval(planName);
  const hasMembershipStatus = Boolean(isLoaded && isSignedIn && !loading && !error && currentPlanCode);
  const isCurrentPlan =
    hasMembershipStatus &&
    ((planBillingInterval === "free" && currentPlanCode === "free") ||
      (currentPlanCode === "pro" && currentBillingInterval === planBillingInterval));

  if (isCurrentPlan) {
    return (
      <div className="mt-6 inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] text-sm font-semibold text-white/45">
        <Check className="size-4" />
        Your current plan
      </div>
    );
  }

  if (planName === "Pro") {
    return (
      <>
        <UpgradeButton label={cta} />
        {!isPro && <PromoCodeForm />}
      </>
    );
  }

  if (planName === "Pro Yearly") {
    return <UpgradeButton interval="year" label={cta} />;
  }

  return (
    <Link
      href={href || "/signup"}
      className="mt-6 inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/[0.05] text-sm font-semibold text-white transition hover:bg-white/[0.09]"
    >
      {cta}
      <ArrowRight className="size-4" />
    </Link>
  );
}

function getPlanBillingInterval(planName: MembershipPlanActionProps["planName"]) {
  if (planName === "Pro Yearly") return "year";
  if (planName === "Pro") return "month";
  return "free";
}
