"use client";

import { useEffect, useMemo, useState } from "react";

type FeatureRule = {
  enabled: boolean;
  limit?: number | null;
  resetEveryDays?: number | null;
  unit: string;
  metadata?: Record<string, unknown>;
};

export type EntitlementSnapshot = {
  userId: string;
  plan: {
    id: string;
    code: string;
    name: string;
    version: number;
  };
  subscription: {
    id: string;
    billingInterval: "free" | "month" | "year";
    status: string;
    provider: string;
    currentPeriodStart: string;
    currentPeriodEnd: string;
    cancelAtPeriodEnd: boolean;
  } | null;
  features: Record<string, FeatureRule>;
  tokenUsage: {
    used: number;
    limit: number;
    remaining: number;
    resetsAt: string;
    exhausted: boolean;
  };
};

type UseEntitlementsOptions = {
  enabled?: boolean;
};

let inFlightEntitlementsRequest: Promise<EntitlementSnapshot> | null = null;
const ENTITLEMENTS_UPDATED_EVENT = "rainfall:entitlements-updated";

export function notifyEntitlementsUpdated() {
  inFlightEntitlementsRequest = null;

  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(ENTITLEMENTS_UPDATED_EVENT));
  }
}

function getEntitlements() {
  if (!inFlightEntitlementsRequest) {
    inFlightEntitlementsRequest = fetch("/api/me/entitlements", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Could not load membership");

        return (await response.json()) as EntitlementSnapshot;
      })
      .finally(() => {
        inFlightEntitlementsRequest = null;
      });
  }

  return inFlightEntitlementsRequest;
}

export function useEntitlements({ enabled = true }: UseEntitlementsOptions = {}) {
  const [snapshot, setSnapshot] = useState<EntitlementSnapshot | null>(null);
  const [loading, setLoading] = useState(enabled);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    function refreshEntitlements() {
      setRefreshKey((key) => key + 1);
    }

    window.addEventListener(ENTITLEMENTS_UPDATED_EVENT, refreshEntitlements);

    return () => {
      window.removeEventListener(ENTITLEMENTS_UPDATED_EVENT, refreshEntitlements);
    };
  }, []);

  useEffect(() => {
    let active = true;

    if (!enabled) {
      return () => {
        active = false;
      };
    }

    async function load() {
      setLoading(true);
      setError(null);

      try {
        const data = await getEntitlements();
        if (active) setSnapshot(data);
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : "Could not load membership");
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();

    return () => {
      active = false;
    };
  }, [enabled, refreshKey]);

  return useMemo(
    () => {
      const activeSnapshot = enabled ? snapshot : null;
      const activeLoading = enabled ? loading : false;
      const activeError = enabled ? error : null;

      return {
        snapshot: activeSnapshot,
        loading: activeLoading,
        error: activeError,
        isPro: activeSnapshot?.plan.code?.toLowerCase() === "pro",
        canUploadTemplates: Boolean(activeSnapshot?.features.template_upload?.enabled),
        canUseZohoCrm: Boolean(activeSnapshot?.features.zoho_crm?.enabled),
        canUseGitHub: Boolean(activeSnapshot?.features.github_integration?.enabled),
        tokenUsage: activeSnapshot?.tokenUsage ?? null,
      };
    },
    [enabled, snapshot, loading, error]
  );
}
