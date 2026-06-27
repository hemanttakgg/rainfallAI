"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { Gift, Loader2, Ticket } from "lucide-react";
import { toast } from "sonner";

import { notifyEntitlementsUpdated } from "@/hooks/use-entitlements";

export function PromoCodeForm() {
  const router = useRouter();
  const { isLoaded, isSignedIn } = useUser();
  const [code, setCode] = useState("");
  const [saving, setSaving] = useState(false);
  const [redeemed, setRedeemed] = useState(false);

  useEffect(() => {
    let active = true;

    if (!isLoaded || !isSignedIn) {
      return () => {
        active = false;
      };
    }

    async function loadPromoStatus() {
      const response = await fetch("/api/promo-status", { cache: "no-store" });
      if (!response.ok) return;

      const data = (await response.json()) as { redeemed?: boolean };
      if (active) setRedeemed(Boolean(data.redeemed));
    }

    void loadPromoStatus();

    return () => {
      active = false;
    };
  }, [isLoaded, isSignedIn]);

  if (isSignedIn && redeemed) {
    return null;
  }

  async function redeemPromo() {
    if (!isLoaded || saving) return;

    if (!isSignedIn) {
      router.push("/login");
      return;
    }

    const normalizedCode = code.trim().toUpperCase();
    if (!normalizedCode) {
      toast.error("Enter your promo code first");
      return;
    }

    setSaving(true);

    try {
      const response = await fetch("/api/redeem-promo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: normalizedCode }),
      });
      const result = await response.json().catch(() => ({}));

      if (response.status === 401) {
        router.push("/login");
        return;
      }

      if (!response.ok || !result.success) {
        throw new Error(result.error || "Could not redeem promo code");
      }

      toast.success(
        result.alreadyRedeemed
          ? "This account already redeemed SOFTILY."
          : "Promo activated. Pro is unlocked for one month."
      );
      setRedeemed(true);
      notifyEntitlementsUpdated();
      router.refresh();
      router.push("/features");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not redeem promo code");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mt-5 rounded-xl border border-cyan-300/18 bg-cyan-300/[0.055] p-4">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-lg border border-cyan-300/20 bg-cyan-300/10 text-cyan-200">
          <Gift className="size-4" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-cyan-50">Have a promo code?</p>
          <p className="mt-1 text-xs leading-5 text-cyan-50/55">
            Redeem a valid code to unlock Pro without checkout.
          </p>
          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <div className="relative min-w-0 flex-1">
              <Ticket className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-cyan-100/45" />
              <input
                value={code}
                onChange={(event) => setCode(event.target.value.toUpperCase())}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    void redeemPromo();
                  }
                }}
                disabled={saving}
                placeholder="Enter code"
                className="h-10 w-full rounded-lg border border-white/10 bg-black/20 pl-9 pr-3 text-sm font-semibold uppercase tracking-[0.08em] text-white outline-none transition placeholder:font-medium placeholder:tracking-normal placeholder:text-white/28 focus:border-cyan-300/35 focus:ring-2 focus:ring-cyan-300/10 disabled:opacity-50"
              />
            </div>
            <button
              type="button"
              onClick={redeemPromo}
              disabled={!isLoaded || saving}
              className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg bg-white px-4 text-sm font-semibold text-[#040609] transition hover:bg-white/90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving && <Loader2 className="size-4 animate-spin" />}
              Redeem
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
