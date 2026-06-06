"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { CheckCircle2, Cloud, FileText, Link2, Loader2, LockKeyhole, PlugZap, RefreshCcw, Radar, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useEntitlements } from "@/hooks/use-entitlements";

type ZohoStatus = {
  success: boolean;
  connected: boolean;
  connection: {
    status: "connected" | "disconnected" | "error";
    organizationName: string;
    organizationId: string;
    connectedUserName: string | null;
    connectedUserEmail: string | null;
    apiDomain: string;
    connectedAt: string;
    updatedAt: string;
    expiresAt: string;
  } | null;
  error?: string;
};

type ConnectAppsPanelProps = {
  theme?: "dark" | "light";
  onOpenDocs?: (source?: string, markdown?: string, manualGenerationMode?: boolean) => void;
};

type SnapshotStatus = {
  success: boolean;
  hasSnapshot: boolean;
  snapshot: {
    id: string;
    organizationName: string;
    status: "completed" | "failed";
    summary: {
      modules: number;
      fields: number;
      layouts: number;
      relatedLists: number;
      workflows: number;
      customFunctions: number;
      automationActions: number;
      warnings: number;
    };
    warnings: string[];
    scanErrors: string[];
    scanStartedAt: string;
    scanCompletedAt: string;
  } | null;
  error?: string;
};

export function ConnectAppsPanel({ theme = "dark", onOpenDocs }: ConnectAppsPanelProps) {
  const [status, setStatus] = useState<ZohoStatus | null>(null);
  const [snapshotStatus, setSnapshotStatus] = useState<SnapshotStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [working, setWorking] = useState<"connect" | "disconnect" | "scan" | "docs" | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const { canUseZohoCrm, loading: entitlementLoading } = useEntitlements();
  const isLight = theme === "light";

  const loadStatus = useCallback(async () => {
    try {
      const response = await fetch("/api/integrations/zoho/status", { cache: "no-store" });
      const data = (await response.json()) as ZohoStatus;

      if (!response.ok) throw new Error(data.error || "Could not load Zoho CRM status");
      setStatus(data);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not load Zoho CRM status");
    }
  }, []);

  const loadSnapshotStatus = useCallback(async () => {
    try {
      const response = await fetch("/api/integrations/zoho/snapshot", { cache: "no-store" });
      const data = (await response.json()) as SnapshotStatus;

      if (!response.ok) throw new Error(data.error || "Could not load Zoho CRM scan status");
      setSnapshotStatus(data);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not load Zoho CRM scan status");
    }
  }, []);

  const loadAllStatus = useCallback(async () => {
    try {
      await Promise.all([loadStatus(), loadSnapshotStatus()]);
    } finally {
      setLoading(false);
    }
  }, [loadSnapshotStatus, loadStatus]);

  useEffect(() => {
    if (entitlementLoading) return;

    const initialMessage = getInitialZohoMessage();
    if (initialMessage) {
      window.setTimeout(() => setMessage(initialMessage), 0);
    }

    cleanupQueryParams();
    if (!canUseZohoCrm) {
      window.setTimeout(() => {
        setStatus(null);
        setSnapshotStatus(null);
        setLoading(false);
      }, 0);
      return;
    }

    void loadAllStatus();
  }, [canUseZohoCrm, entitlementLoading, loadAllStatus]);

  async function connectZoho() {
    if (!canUseZohoCrm) {
      setMessage("Zoho CRM integration is available on Pro and Pro Yearly plans.");
      return;
    }

    setWorking("connect");
    setMessage(null);

    try {
      const response = await fetch("/api/integrations/zoho/connect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ redirectPath: "/dashboard" }),
      });
      const data = (await response.json()) as { success?: boolean; authorizationUrl?: string; error?: string };

      if (!response.ok || !data.authorizationUrl) {
        throw new Error(data.error || "Could not start Zoho CRM connection");
      }

      window.location.href = data.authorizationUrl;
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not start Zoho CRM connection");
      setWorking(null);
    }
  }

  async function disconnectZoho() {
    if (!canUseZohoCrm) return;

    const confirmed = window.confirm("Disconnect Zoho CRM from Rainfall?");
    if (!confirmed) return;

    setWorking("disconnect");
    setMessage(null);

    try {
      const response = await fetch("/api/integrations/zoho/disconnect", {
        method: "DELETE",
      });
      const data = (await response.json().catch(() => ({}))) as { error?: string };

      if (!response.ok) throw new Error(data.error || "Could not disconnect Zoho CRM");

      setMessage("Zoho CRM disconnected.");
      await loadAllStatus();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not disconnect Zoho CRM");
    } finally {
      setWorking(null);
    }
  }

  async function scanCrm() {
    if (!canUseZohoCrm) {
      setMessage("Zoho CRM scanning is available on Pro and Pro Yearly plans.");
      return;
    }

    setWorking("scan");
    setMessage(null);

    try {
      const response = await fetch("/api/integrations/zoho/scan", {
        method: "POST",
      });
      const data = (await response.json()) as { success?: boolean; error?: string };

      if (!response.ok) throw new Error(data.error || "Could not scan Zoho CRM");

      setMessage("Zoho CRM scan completed.");
      await loadSnapshotStatus();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not scan Zoho CRM");
    } finally {
      setWorking(null);
    }
  }

  async function generateCrmDocs() {
    if (!canUseZohoCrm) {
      setMessage("Zoho CRM documentation is available on Pro and Pro Yearly plans.");
      return;
    }

    const confirmed = window.confirm(
      "This will prepare your full CRM scan for AI documentation. Large CRMs can consume many AI tokens when you click Generate Documentation in the docs workspace. Continue?"
    );
    if (!confirmed) return;

    setWorking("docs");
    setMessage(null);

    try {
      const response = await fetch("/api/integrations/zoho/documentation-source", {
        cache: "no-store",
      });
      const data = (await response.json()) as { success?: boolean; source?: string; error?: string };

      if (!response.ok || !data.source) {
        throw new Error(data.error || "Could not prepare CRM documentation");
      }

      onOpenDocs?.(data.source, undefined, true);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not prepare CRM documentation");
    } finally {
      setWorking(null);
    }
  }

  const proLocked = !entitlementLoading && !canUseZohoCrm;
  const connected = Boolean(canUseZohoCrm && status?.connected && status.connection);

  return (
    <div className={`flex h-full overflow-y-auto p-4 sm:p-6 ${
      isLight
        ? "bg-[radial-gradient(circle_at_18%_0%,rgba(34,211,238,0.18),transparent_34%),radial-gradient(circle_at_86%_18%,rgba(16,185,129,0.12),transparent_30%),linear-gradient(135deg,#f8fbff_0%,#f4f8fb_52%,#edf6f8_100%)] text-slate-950"
        : "bg-[#080a10] text-white"
    }`}>
      <div className="mx-auto flex h-full w-full max-w-5xl flex-col">
        <div className="flex items-start gap-4">
          <div className={`grid size-11 shrink-0 place-items-center rounded-lg border ${
            isLight ? "border-cyan-200 bg-cyan-50 text-cyan-700" : "border-cyan-300/20 bg-cyan-300/10 text-cyan-200"
          }`}>
            <PlugZap className="size-5" />
          </div>
          <div>
            <p className={`text-xs font-medium uppercase tracking-[0.18em] ${isLight ? "text-slate-500" : "text-white/32"}`}>
              Connect apps
            </p>
            <h2 className={`mt-2 text-lg font-semibold ${isLight ? "text-slate-950" : "text-white"}`}>
              CRM connections
            </h2>
            <p className={`mt-2 max-w-2xl text-sm leading-6 ${isLight ? "text-slate-600" : "text-white/48"}`}>
              Connect Zoho CRM so Rainfall can securely prepare for metadata-driven CRM documentation.
            </p>
          </div>
        </div>

        <section className={`mt-6 rounded-lg border p-5 backdrop-blur-xl ${
          isLight ? "border-slate-200 bg-white/78 shadow-sm" : "border-white/10 bg-white/[0.03]"
        }`}>
          <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
            <div className="flex min-w-0 gap-4">
              <ZohoMark />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className={`text-base font-semibold ${isLight ? "text-slate-950" : "text-white"}`}>
                    Zoho CRM
                  </h3>
                  <span className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs font-medium ${
                    connected
                      ? isLight
                        ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                        : "border-emerald-300/20 bg-emerald-300/10 text-emerald-100"
                      : isLight
                        ? "border-slate-200 bg-slate-50 text-slate-500"
                        : "border-white/10 bg-white/[0.04] text-white/45"
                  }`}>
                    {connected ? <CheckCircle2 className="size-3.5" /> : <Cloud className="size-3.5" />}
                    {connected ? "Connected" : "Not connected"}
                  </span>
                </div>

                <p className={`mt-2 text-sm leading-6 ${isLight ? "text-slate-600" : "text-white/48"}`}>
                  Connect Zoho CRM, scan metadata, and generate CRM documentation from modules, fields, layouts, workflows, and functions.
                </p>

                {proLocked ? (
                  <div className={`mt-5 rounded-lg border p-4 ${
                    isLight ? "border-amber-200 bg-amber-50 text-amber-950" : "border-amber-300/20 bg-amber-300/[0.08] text-amber-50"
                  }`}>
                    <div className="flex items-start gap-3">
                      <LockKeyhole className="mt-0.5 size-4 shrink-0" />
                      <div>
                        <p className="text-sm font-semibold">Zoho CRM is a Pro integration.</p>
                        <p className={`mt-1 text-sm leading-6 ${isLight ? "text-amber-900/70" : "text-amber-50/60"}`}>
                          Upgrade to Pro or Pro Yearly to connect CRM accounts, scan metadata, and generate complete CRM documentation.
                        </p>
                      </div>
                    </div>
                  </div>
                ) : loading ? (
                  <div className={`mt-5 flex items-center gap-2 text-sm ${isLight ? "text-slate-500" : "text-white/45"}`}>
                    <Loader2 className="size-4 animate-spin" />
                    Checking connection
                  </div>
                ) : connected && status?.connection ? (
                  <>
                    <div className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
                      <Info label="Organization" value={status.connection.organizationName} isLight={isLight} />
                      <Info
                        label="Connected user"
                        value={status.connection.connectedUserEmail || status.connection.connectedUserName || "Zoho user"}
                        isLight={isLight}
                      />
                      <Info
                        label="Connected on"
                        value={new Date(status.connection.connectedAt).toLocaleDateString()}
                        isLight={isLight}
                      />
                      <Info label="API domain" value={status.connection.apiDomain} isLight={isLight} />
                    </div>

                    {snapshotStatus?.snapshot && (
                      <div className={`mt-4 rounded-lg border p-3 ${
                        isLight ? "border-slate-200 bg-white/80" : "border-white/10 bg-black/20"
                      }`}>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className={`text-sm font-semibold ${isLight ? "text-slate-900" : "text-white/82"}`}>
                            Latest CRM scan
                          </p>
                          <p className={`text-xs ${isLight ? "text-slate-500" : "text-white/38"}`}>
                            {new Date(snapshotStatus.snapshot.scanCompletedAt).toLocaleString()}
                          </p>
                        </div>
                        <div className="mt-3 grid gap-2 text-xs sm:grid-cols-3">
                          <Metric label="Modules" value={snapshotStatus.snapshot.summary.modules} isLight={isLight} />
                          <Metric label="Fields" value={snapshotStatus.snapshot.summary.fields} isLight={isLight} />
                          <Metric label="Layouts" value={snapshotStatus.snapshot.summary.layouts} isLight={isLight} />
                          <Metric label="Relations" value={snapshotStatus.snapshot.summary.relatedLists} isLight={isLight} />
                          <Metric label="Workflows" value={snapshotStatus.snapshot.summary.workflows} isLight={isLight} />
                          <Metric label="Functions" value={snapshotStatus.snapshot.summary.customFunctions} isLight={isLight} />
                          <Metric label="Warnings" value={snapshotStatus.snapshot.summary.warnings} isLight={isLight} />
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <p className={`mt-5 text-sm ${isLight ? "text-slate-500" : "text-white/42"}`}>
                    Zoho CRM is not connected yet.
                  </p>
                )}
              </div>
            </div>

            <div className="flex shrink-0 flex-wrap gap-3">
              <Button type="button" onClick={connectZoho} disabled={Boolean(working) || entitlementLoading}>
                {working === "connect" ? <Loader2 className="size-4 animate-spin" /> : connected ? <RefreshCcw className="size-4" /> : <Link2 className="size-4" />}
                {connected ? "Reconnect" : "Connect CRM"}
              </Button>

              {proLocked && (
                <Link
                  href="/membership#plans"
                  className="inline-flex h-9 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-md bg-white px-4 text-sm font-medium text-[#070a10] shadow-lg shadow-white/10 transition hover:bg-white/90"
                >
                  <LockKeyhole className="size-4" />
                  Upgrade
                </Link>
              )}

              {connected && (
                <>
                  <Button type="button" variant="secondary" onClick={scanCrm} disabled={Boolean(working)}>
                    {working === "scan" ? <Loader2 className="size-4 animate-spin" /> : <Radar className="size-4" />}
                    Scan CRM
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={generateCrmDocs}
                    disabled={Boolean(working) || !snapshotStatus?.hasSnapshot || !onOpenDocs}
                  >
                    {working === "docs" ? <Loader2 className="size-4 animate-spin" /> : <FileText className="size-4" />}
                    Generate Docs
                  </Button>
                  <Button
                    type="button"
                    variant="danger"
                    onClick={disconnectZoho}
                    disabled={Boolean(working)}
                  >
                    {working === "disconnect" ? <Loader2 className="size-4 animate-spin" /> : <Trash2 className="size-4" />}
                    Disconnect
                  </Button>
                </>
              )}
            </div>
          </div>

          {message && (
            <p className={`mt-5 rounded-lg border px-3 py-2 text-sm ${
              isLight ? "border-cyan-200 bg-cyan-50 text-cyan-800" : "border-cyan-300/20 bg-cyan-300/10 text-cyan-100"
            }`}>
              {message}
            </p>
          )}
        </section>
      </div>
    </div>
  );
}

function ZohoMark() {
  return (
    <div className="grid size-14 shrink-0 place-items-center rounded-lg border border-white/10 bg-white p-1 shadow-sm">
      <Image
        src="/zoho-logo.png"
        alt="Zoho logo"
        width={52}
        height={52}
        className="size-full object-contain"
        priority={false}
      />
    </div>
  );
}

function Info({ label, value, isLight }: { label: string; value: string; isLight: boolean }) {
  return (
    <div className={`rounded-lg border px-3 py-2 ${
      isLight ? "border-slate-200 bg-white/80" : "border-white/10 bg-black/20"
    }`}>
      <p className={`text-xs ${isLight ? "text-slate-500" : "text-white/36"}`}>{label}</p>
      <p className={`mt-1 truncate font-medium ${isLight ? "text-slate-900" : "text-white/82"}`}>{value}</p>
    </div>
  );
}

function Metric({ label, value, isLight }: { label: string; value: number; isLight: boolean }) {
  return (
    <div className={`rounded-md px-2 py-1.5 ${
      isLight ? "bg-slate-50 text-slate-700" : "bg-white/[0.04] text-white/68"
    }`}>
      <span className="font-semibold">{value.toLocaleString()}</span> {label}
    </div>
  );
}

function cleanupQueryParams() {
  const url = new URL(window.location.href);
  const shouldClean = url.searchParams.has("zoho") || url.searchParams.has("message");

  if (!shouldClean) return;

  url.searchParams.delete("zoho");
  url.searchParams.delete("message");
  window.history.replaceState({}, "", url);
}

function getInitialZohoMessage() {
  if (typeof window === "undefined") return null;

  const params = new URLSearchParams(window.location.search);
  const zohoResult = params.get("zoho");

  if (zohoResult === "connected") return "Zoho CRM connected.";
  if (zohoResult === "error") return params.get("message") || "Zoho CRM connection failed.";

  return null;
}
