"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { CheckCircle2, ChevronDown, Cloud, Code2, FileText, Link2, Loader2, LockKeyhole, PlugZap, Radar, RefreshCcw, Save, Search, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useEntitlements } from "@/hooks/use-entitlements";
import { GitHubPanel } from "@/workspace/GitHubPanel";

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
      customViews?: number;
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

type FunctionSourceItem = {
  functionKey: string;
  functionName: string;
  apiName: string | null;
  sourceCodeReturned: boolean;
  savedSourceCode: string | null;
  savedSourceUpdatedAt: string | null;
};

export function ConnectAppsPanel({ theme = "dark", onOpenDocs }: ConnectAppsPanelProps) {
  const [status, setStatus] = useState<ZohoStatus | null>(null);
  const [snapshotStatus, setSnapshotStatus] = useState<SnapshotStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [working, setWorking] = useState<"connect" | "disconnect" | "scan" | "docs" | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [manageOpen, setManageOpen] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [functionPanelOpen, setFunctionPanelOpen] = useState(false);
  const [functionSources, setFunctionSources] = useState<FunctionSourceItem[]>([]);
  const [functionSourcesLoading, setFunctionSourcesLoading] = useState(false);
  const [functionSourceSaving, setFunctionSourceSaving] = useState(false);
  const [selectedFunctionKey, setSelectedFunctionKey] = useState("");
  const [functionSourceCode, setFunctionSourceCode] = useState("");
  const [functionSearch, setFunctionSearch] = useState("");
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

  const loadFunctionSources = useCallback(async () => {
    setFunctionSourcesLoading(true);

    try {
      const response = await fetch("/api/integrations/zoho/functions", { cache: "no-store" });
      const data = (await response.json()) as { success?: boolean; functions?: FunctionSourceItem[]; error?: string };

      if (!response.ok) throw new Error(data.error || "Could not load function sources");

      const functions = data.functions ?? [];
      setFunctionSources(functions);

      const nextSelected = functions[0]?.functionKey || "";
      setSelectedFunctionKey(nextSelected);
      setFunctionSourceCode(functions.find((item) => item.functionKey === nextSelected)?.savedSourceCode || "");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not load function sources");
    } finally {
      setFunctionSourcesLoading(false);
    }
  }, []);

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
      const data = (await response.json()) as { success?: boolean; snapshot?: { summary?: { warnings?: number }; scanErrors?: string[] }; error?: string };

      if (!response.ok) throw new Error(data.error || "Could not scan Zoho CRM");

      const warningCount = data.snapshot?.summary?.warnings ?? 0;
      const errorCount = data.snapshot?.scanErrors?.length ?? 0;
      setMessage(
        warningCount || errorCount
          ? `Zoho CRM scan completed with ${warningCount.toLocaleString()} warnings and ${errorCount.toLocaleString()} errors. Open View details to inspect them.`
          : "Zoho CRM scan completed."
      );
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

  async function saveFunctionSource() {
    const selected = functionSources.find((item) => item.functionKey === selectedFunctionKey);
    if (!selected) {
      setMessage("Select a Zoho function first.");
      return;
    }

    if (!functionSourceCode.trim()) {
      setMessage("Paste the Deluge function source before saving.");
      return;
    }

    setFunctionSourceSaving(true);
    setMessage(null);

    try {
      const response = await fetch("/api/integrations/zoho/functions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          functionKey: selected.functionKey,
          functionName: selected.functionName,
          apiName: selected.apiName,
          sourceCode: functionSourceCode,
        }),
      });
      const data = (await response.json().catch(() => ({}))) as { error?: string };

      if (!response.ok) throw new Error(data.error || "Could not save function source");

      setMessage("Function source saved. CRM docs and chat will use it.");
      setFunctionSources((current) =>
        current.map((item) =>
          item.functionKey === selected.functionKey
            ? {
                ...item,
                savedSourceCode: functionSourceCode,
                savedSourceUpdatedAt: new Date().toISOString(),
              }
            : item
        )
      );
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not save function source");
    } finally {
      setFunctionSourceSaving(false);
    }
  }

  const proLocked = !entitlementLoading && !canUseZohoCrm;
  const connected = Boolean(canUseZohoCrm && status?.connected && status.connection);
  const scanIssues = [
    ...(snapshotStatus?.snapshot?.scanErrors ?? []).map((issue) => ({ kind: "Error", text: issue })),
    ...(snapshotStatus?.snapshot?.warnings ?? []).map((issue) => ({ kind: "Warning", text: issue })),
  ];
  const selectedFunction = functionSources.find((item) => item.functionKey === selectedFunctionKey);
  const savedFunctionCount = functionSources.filter((item) => item.savedSourceCode || item.sourceCodeReturned).length;
  const filteredFunctionSources = functionSources.filter((item) => {
    const query = functionSearch.trim().toLowerCase();
    if (!query) return true;

    return `${item.functionName} ${item.apiName || ""}`.toLowerCase().includes(query);
  });

  return (
    <div className={`flex h-full min-h-0 overflow-y-scroll overscroll-contain p-4 [scrollbar-gutter:stable] sm:p-6 ${
      isLight
        ? "bg-[radial-gradient(circle_at_18%_0%,rgba(34,211,238,0.18),transparent_34%),radial-gradient(circle_at_86%_18%,rgba(16,185,129,0.12),transparent_30%),linear-gradient(135deg,#f8fbff_0%,#f4f8fb_52%,#edf6f8_100%)] text-slate-950"
        : "bg-[#080a10] text-white"
    }`}>
      <div className="mx-auto flex min-h-full w-full max-w-6xl flex-col">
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
              Integrations marketplace
            </h2>
            <p className={`mt-2 max-w-2xl text-sm leading-6 ${isLight ? "text-slate-600" : "text-white/48"}`}>
              Connect business apps so Rainfall can understand source systems, answer context-aware questions, and prepare complete documentation.
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <p className={`text-xs font-semibold uppercase tracking-[0.18em] ${isLight ? "text-slate-500" : "text-white/28"}`}>
            Available now
          </p>
          <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${
            isLight ? "border-slate-200 bg-white/80 text-slate-500" : "border-white/10 bg-white/[0.04] text-white/40"
          }`}>
            CRM metadata and repositories
          </span>
        </div>

        <section className={`relative mt-3 shrink-0 overflow-hidden rounded-xl border p-5 transition ${
          isLight ? "border-slate-200 bg-white/90 shadow-sm hover:border-slate-300" : "border-white/10 bg-[#0d1017] hover:border-white/15"
        }`}>
          <div className="flex flex-col gap-5">
            <div className="flex min-w-0 flex-1 gap-4">
              <ZohoMark />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className={`text-base font-semibold ${isLight ? "text-slate-950" : "text-white"}`}>
                    Zoho CRM
                  </h3>
                  <span className={`inline-flex items-center rounded-md border px-2 py-1 text-xs font-medium ${
                    isLight ? "border-cyan-200 bg-cyan-50 text-cyan-700" : "border-cyan-300/20 bg-cyan-300/10 text-cyan-100"
                  }`}>
                    Pro
                  </span>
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

                <p className={`mt-2 max-w-3xl text-sm leading-6 ${isLight ? "text-slate-600" : "text-white/48"}`}>
                  Connect Zoho CRM, scan metadata, and generate CRM documentation from modules, fields, layouts, workflows, and functions.
                </p>

                {connected && (
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <Button type="button" variant="secondary" onClick={scanCrm} disabled={Boolean(working)}>
                      {working === "scan" ? <Loader2 className="size-4 animate-spin" /> : <Radar className="size-4" />}
                      Scan CRM
                    </Button>
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={generateCrmDocs}
                      disabled={Boolean(working) || !snapshotStatus?.hasSnapshot || !onOpenDocs}
                      title={!snapshotStatus?.hasSnapshot ? "Scan Zoho CRM before generating documentation" : undefined}
                    >
                      {working === "docs" ? <Loader2 className="size-4 animate-spin" /> : <FileText className="size-4" />}
                      Generate Docs
                    </Button>
                    <button
                      type="button"
                      onClick={() => setManageOpen((current) => !current)}
                      className={`inline-flex h-9 items-center justify-center gap-2 rounded-lg border px-4 text-sm font-semibold transition ${
                        isLight
                          ? "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                          : "border-white/10 bg-white/[0.05] text-white/72 hover:bg-white/[0.08]"
                      }`}
                      aria-expanded={manageOpen}
                    >
                      Manage
                      <ChevronDown className={`size-4 transition-transform ${manageOpen ? "rotate-180" : ""}`} />
                    </button>
                  </div>
                )}

                {proLocked ? (
                  <div className={`mt-5 rounded-lg border p-4 ${
                    isLight ? "border-cyan-200 bg-cyan-50 text-cyan-950" : "border-cyan-300/20 bg-cyan-300/[0.08] text-cyan-50"
                  }`}>
                    <div className="flex items-start gap-3">
                      <LockKeyhole className="mt-0.5 size-4 shrink-0" />
                      <div>
                        <p className="text-sm font-semibold">Zoho CRM is a Pro integration.</p>
                        <p className={`mt-1 text-sm leading-6 ${isLight ? "text-cyan-900/68" : "text-cyan-50/60"}`}>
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
                    {manageOpen && (
                    <div className={`mt-5 max-h-[65dvh] overflow-y-auto overscroll-contain rounded-lg border px-4 py-3 [scrollbar-gutter:stable] ${
                      isLight ? "border-slate-200 bg-white/76" : "border-white/10 bg-black/16"
                    }`}>
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="min-w-0">
                          <p className={`truncate text-sm font-semibold ${isLight ? "text-slate-900" : "text-white/84"}`}>
                            {status.connection.organizationName}
                          </p>
                          <p className={`mt-1 truncate text-xs ${isLight ? "text-slate-500" : "text-white/40"}`}>
                            {snapshotStatus?.snapshot
                              ? `${snapshotStatus.snapshot.summary.modules.toLocaleString()} modules, ${snapshotStatus.snapshot.summary.fields.toLocaleString()} fields scanned`
                              : "Connected. Run a scan to prepare CRM documentation."}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setDetailsOpen((current) => !current)}
                          className={`inline-flex h-8 shrink-0 items-center justify-center gap-2 rounded-md border px-3 text-xs font-semibold transition-all duration-300 ease-out ${
                            isLight
                              ? "border-slate-200 bg-white text-slate-600 hover:border-cyan-200 hover:text-cyan-800"
                              : "border-white/10 bg-white/[0.04] text-white/54 hover:border-cyan-300/20 hover:text-cyan-100"
                          }`}
                          aria-expanded={detailsOpen}
                        >
                          {detailsOpen ? "Hide details" : "View details"}
                          <ChevronDown className={`size-3.5 transition-transform duration-300 ease-out ${detailsOpen ? "rotate-180" : ""}`} />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const nextOpen = !functionPanelOpen;
                            setFunctionPanelOpen(nextOpen);
                            if (nextOpen) void loadFunctionSources();
                          }}
                          className={`inline-flex h-8 shrink-0 items-center justify-center gap-2 rounded-md border px-3 text-xs font-semibold transition-all duration-300 ease-out ${
                            functionPanelOpen
                              ? isLight
                                ? "border-cyan-200 bg-cyan-50 text-cyan-800"
                                : "border-cyan-300/20 bg-cyan-300/10 text-cyan-100"
                              : isLight
                                ? "border-slate-200 bg-white text-slate-600 hover:border-cyan-200 hover:text-cyan-800"
                                : "border-white/10 bg-white/[0.04] text-white/54 hover:border-cyan-300/20 hover:text-cyan-100"
                          }`}
                          aria-expanded={functionPanelOpen}
                        >
                          <Code2 className="size-3.5" />
                          Function source
                        </button>
                      </div>

                      <div className={`grid overflow-hidden transition-all duration-300 ease-out ${
                        detailsOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                      }`}>
                        <div className="min-h-0">
                          <div className="mt-4 grid gap-3 border-t border-white/10 pt-4 text-sm sm:grid-cols-2">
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
                                <Metric label="Views" value={snapshotStatus.snapshot.summary.customViews ?? 0} isLight={isLight} />
                                <Metric label="Workflows" value={snapshotStatus.snapshot.summary.workflows} isLight={isLight} />
                                <Metric label="Functions" value={snapshotStatus.snapshot.summary.customFunctions} isLight={isLight} />
                                <Metric label="Warnings" value={snapshotStatus.snapshot.summary.warnings} isLight={isLight} />
                              </div>
                              {scanIssues.length > 0 && (
                                <div className={`mt-3 rounded-lg border px-3 py-3 ${
                                  isLight ? "border-amber-200 bg-amber-50 text-amber-950" : "border-amber-300/20 bg-amber-300/[0.07] text-amber-50"
                                }`}>
                                  <div className="flex flex-wrap items-center justify-between gap-2">
                                    <p className="text-xs font-semibold uppercase tracking-[0.16em]">Scan issues</p>
                                    <p className={`text-xs ${isLight ? "text-amber-900/70" : "text-amber-50/55"}`}>
                                      {scanIssues.length.toLocaleString()} total
                                    </p>
                                  </div>
                                  <ul className={`mt-2 space-y-1.5 text-xs leading-5 ${isLight ? "text-amber-950/82" : "text-amber-50/72"}`}>
                                    {scanIssues.slice(0, 12).map((issue, index) => (
                                      <li key={`${issue.kind}-${index}`}>
                                        <span className="font-semibold">{issue.kind}:</span> {issue.text}
                                      </li>
                                    ))}
                                  </ul>
                                  {scanIssues.length > 12 && (
                                    <p className={`mt-2 text-xs ${isLight ? "text-amber-900/70" : "text-amber-50/55"}`}>
                                      Showing 12 of {scanIssues.length.toLocaleString()} issues. Generate Docs includes the scan warnings too.
                                    </p>
                                  )}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                      <div className={`grid overflow-hidden transition-all duration-300 ease-out ${
                        functionPanelOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                      }`}>
                        <div className="min-h-0">
                          <div className={`mt-4 overflow-hidden rounded-xl border ${
                            isLight ? "border-slate-200 bg-white/88 shadow-sm" : "border-white/10 bg-[#080b12]"
                          }`}>
                            <div className={`border-b px-4 py-4 ${
                              isLight ? "border-slate-200 bg-slate-50/70" : "border-white/10 bg-white/[0.025]"
                            }`}>
                              <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                                <div className="flex min-w-0 items-start gap-3">
                                  <div className={`grid size-9 shrink-0 place-items-center rounded-lg border ${
                                    isLight ? "border-cyan-200 bg-cyan-50 text-cyan-700" : "border-cyan-300/20 bg-cyan-300/10 text-cyan-100"
                                  }`}>
                                    <Code2 className="size-4" />
                                  </div>
                                  <div className="min-w-0">
                                    <p className={`text-sm font-semibold ${isLight ? "text-slate-900" : "text-white/86"}`}>
                                      Function source library
                                    </p>
                                    <p className={`mt-1 max-w-2xl text-xs leading-5 ${isLight ? "text-slate-500" : "text-white/44"}`}>
                                      Add Deluge source for scanned Zoho functions so docs and chat can explain the actual logic.
                                    </p>
                                  </div>
                                </div>
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className={`rounded-md border px-2.5 py-1 text-xs font-semibold ${
                                    isLight ? "border-slate-200 bg-white text-slate-600" : "border-white/10 bg-black/20 text-white/50"
                                  }`}>
                                    {functionSources.length.toLocaleString()} functions
                                  </span>
                                  <span className={`rounded-md border px-2.5 py-1 text-xs font-semibold ${
                                    savedFunctionCount
                                      ? isLight
                                        ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                                        : "border-emerald-300/20 bg-emerald-300/10 text-emerald-100"
                                      : isLight
                                        ? "border-slate-200 bg-white text-slate-500"
                                        : "border-white/10 bg-black/20 text-white/42"
                                  }`}>
                                    {savedFunctionCount.toLocaleString()} with source
                                  </span>
                                  {functionSourcesLoading && (
                                    <span className={`inline-flex items-center gap-2 text-xs ${isLight ? "text-slate-500" : "text-white/42"}`}>
                                      <Loader2 className="size-3.5 animate-spin" />
                                      Loading
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>

                            {functionSources.length ? (
                              <div className="grid gap-0 lg:grid-cols-[minmax(18rem,24rem)_minmax(0,1fr)]">
                                <div className={`border-b p-3 lg:border-b-0 lg:border-r ${
                                  isLight ? "border-slate-200 bg-slate-50/40" : "border-white/10 bg-black/14"
                                }`}>
                                  <label className={`flex h-10 items-center gap-2 rounded-lg border px-3 ${
                                    isLight ? "border-slate-200 bg-white text-slate-500" : "border-white/10 bg-[#060910] text-white/36"
                                  }`}>
                                    <Search className="size-4 shrink-0" />
                                    <input
                                      value={functionSearch}
                                      onChange={(event) => setFunctionSearch(event.target.value)}
                                      placeholder="Search functions"
                                      className={`min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:opacity-70 ${
                                        isLight ? "text-slate-900" : "text-white/80"
                                      }`}
                                    />
                                  </label>

                                  <div className="mt-3 max-h-[30rem] overflow-y-auto pr-1">
                                    {filteredFunctionSources.map((item) => {
                                      const isSelected = selectedFunctionKey === item.functionKey;
                                      const statusLabel = item.savedSourceCode ? "Saved" : item.sourceCodeReturned ? "From Zoho" : "Needed";

                                      return (
                                        <button
                                          key={item.functionKey}
                                          type="button"
                                          onClick={() => {
                                            setSelectedFunctionKey(item.functionKey);
                                            setFunctionSourceCode(item.savedSourceCode || "");
                                          }}
                                          className={`group mb-1 flex w-full gap-3 rounded-lg border px-3 py-3 text-left transition-all duration-300 ease-out last:mb-0 ${
                                            isSelected
                                              ? isLight
                                                ? "border-cyan-200 bg-cyan-50 text-cyan-950 shadow-sm"
                                                : "border-cyan-300/25 bg-cyan-300/10 text-cyan-50 shadow-[0_0_0_1px_rgba(103,232,249,0.06)]"
                                              : isLight
                                                ? "border-transparent text-slate-600 hover:border-slate-200 hover:bg-white"
                                                : "border-transparent text-white/50 hover:border-white/10 hover:bg-white/[0.04] hover:text-white/78"
                                          }`}
                                        >
                                          <div className={`mt-0.5 grid size-7 shrink-0 place-items-center rounded-md border ${
                                            isSelected
                                              ? isLight
                                                ? "border-cyan-200 bg-white text-cyan-700"
                                                : "border-cyan-300/25 bg-cyan-300/10 text-cyan-100"
                                              : isLight
                                                ? "border-slate-200 bg-white text-slate-400"
                                                : "border-white/10 bg-black/20 text-white/36"
                                          }`}>
                                            <Code2 className="size-3.5" />
                                          </div>
                                          <span className="min-w-0 flex-1">
                                            <span className="line-clamp-2 break-words text-sm font-semibold leading-5">
                                              {item.functionName}
                                            </span>
                                            <span className={`mt-2 inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-semibold ${
                                              item.savedSourceCode
                                                ? isLight
                                                  ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                                                  : "border-emerald-300/20 bg-emerald-300/10 text-emerald-100"
                                                : item.sourceCodeReturned
                                                  ? isLight
                                                    ? "border-cyan-200 bg-cyan-50 text-cyan-700"
                                                    : "border-cyan-300/20 bg-cyan-300/10 text-cyan-100"
                                                  : isLight
                                                    ? "border-slate-200 bg-slate-50 text-slate-500"
                                                    : "border-white/10 bg-white/[0.03] text-white/42"
                                            }`}>
                                              {item.savedSourceCode && <CheckCircle2 className="size-3" />}
                                              {statusLabel}
                                            </span>
                                          </span>
                                        </button>
                                      );
                                    })}

                                    {!filteredFunctionSources.length && (
                                      <div className={`rounded-lg border border-dashed px-3 py-8 text-center text-sm ${
                                        isLight ? "border-slate-200 bg-white text-slate-500" : "border-white/10 bg-white/[0.02] text-white/42"
                                      }`}>
                                        No functions match that search.
                                      </div>
                                    )}
                                  </div>
                                </div>

                                <div className="min-w-0 p-4">
                                  <div className={`overflow-hidden rounded-xl border ${
                                    isLight ? "border-slate-200 bg-white" : "border-white/10 bg-[#050810]"
                                  }`}>
                                    <div className={`flex flex-col gap-3 border-b px-4 py-3 sm:flex-row sm:items-center sm:justify-between ${
                                      isLight ? "border-slate-200 bg-slate-50/70" : "border-white/10 bg-white/[0.025]"
                                    }`}>
                                      <div className="min-w-0">
                                        <p className={`truncate text-sm font-semibold ${isLight ? "text-slate-900" : "text-white/86"}`}>
                                          {selectedFunction?.functionName || "Select a function"}
                                        </p>
                                        <div className="mt-1 flex flex-wrap items-center gap-2">
                                          <span className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${
                                            selectedFunction?.savedSourceCode
                                              ? isLight
                                                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                                                : "border-emerald-300/20 bg-emerald-300/10 text-emerald-100"
                                              : isLight
                                                ? "border-slate-200 bg-white text-slate-500"
                                                : "border-white/10 bg-black/20 text-white/42"
                                          }`}>
                                            {selectedFunction?.savedSourceCode ? "Saved source" : "Manual source"}
                                          </span>
                                          {selectedFunction?.apiName && (
                                            <span className={`max-w-full truncate rounded-md border px-2 py-0.5 font-mono text-[11px] ${
                                              isLight ? "border-slate-200 bg-white text-slate-500" : "border-white/10 bg-black/20 text-white/42"
                                            }`}>
                                              {selectedFunction.apiName}
                                            </span>
                                          )}
                                        </div>
                                      </div>
                                      <Button
                                        type="button"
                                        size="sm"
                                        onClick={saveFunctionSource}
                                        disabled={functionSourceSaving || !selectedFunction || !functionSourceCode.trim()}
                                      >
                                        {functionSourceSaving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
                                        Save source
                                      </Button>
                                    </div>

                                    <textarea
                                      value={functionSourceCode}
                                      onChange={(event) => setFunctionSourceCode(event.target.value)}
                                      disabled={!selectedFunction || functionSourceSaving}
                                      spellCheck={false}
                                      placeholder="Paste Deluge function code here..."
                                      className={`min-h-[30rem] w-full resize-y border-0 px-4 py-4 font-mono text-xs leading-6 outline-none transition disabled:opacity-50 ${
                                        isLight
                                          ? "bg-white text-slate-900 placeholder:text-slate-400"
                                          : "bg-[#050810] text-white/82 placeholder:text-white/28"
                                      }`}
                                    />
                                  </div>

                                  <p className={`mt-3 text-xs leading-5 ${isLight ? "text-slate-500" : "text-white/38"}`}>
                                    {selectedFunction?.savedSourceUpdatedAt
                                      ? `Last saved ${new Date(selectedFunction.savedSourceUpdatedAt).toLocaleString()}.`
                                      : "Copy the function body from Zoho CRM and save it here once. Future docs and chat responses will include it automatically."}
                                  </p>
                                </div>
                              </div>
                            ) : (
                              <div className={`mt-4 rounded-lg border border-dashed px-4 py-5 text-sm ${
                                isLight ? "border-slate-200 bg-slate-50/75 text-slate-500" : "border-white/10 bg-black/16 text-white/42"
                              }`}>
                                Scan Zoho CRM first, or make sure workflow function references are available in the scan.
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                    )}
                  </>
                ) : (
                  <div className={`mt-5 rounded-lg border border-dashed px-4 py-3 ${
                    isLight ? "border-slate-200 bg-slate-50/75 text-slate-500" : "border-white/10 bg-black/16 text-white/42"
                  }`}>
                    <p className="text-sm">Zoho CRM is ready to connect.</p>
                  </div>
                )}
              </div>
            </div>

            {connected && status?.connection && (
              <div className={`-mx-5 flex flex-col gap-2 border-y px-5 py-3 text-xs sm:flex-row sm:items-center sm:justify-between ${
                !manageOpen && !message ? "-mb-5 border-b-0" : ""
              } ${
                isLight ? "border-slate-200 bg-slate-50/65 text-slate-500" : "border-white/8 bg-black/15 text-white/38"
              }`}>
                <div className="min-w-0">
                  <span className={`font-semibold ${isLight ? "text-slate-800" : "text-white/76"}`}>
                    {status.connection.organizationName}
                  </span>
                  <span className="mx-2" aria-hidden>•</span>
                  <span>
                    {snapshotStatus?.snapshot
                      ? `${snapshotStatus.snapshot.summary.modules.toLocaleString()} modules • ${snapshotStatus.snapshot.summary.fields.toLocaleString()} fields`
                      : "Ready to scan"}
                  </span>
                </div>
                <span>{snapshotStatus?.snapshot ? `Scanned ${new Date(snapshotStatus.snapshot.scanCompletedAt).toLocaleDateString()}` : "Not scanned yet"}</span>
              </div>
            )}

            {(!connected || manageOpen) && (
            <div className="flex w-full shrink-0 flex-wrap gap-3">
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
            )}
          </div>

          {message && (
            <p className={`mt-5 rounded-lg border px-3 py-2 text-sm ${
              isLight ? "border-cyan-200 bg-cyan-50 text-cyan-800" : "border-cyan-300/20 bg-cyan-300/10 text-cyan-100"
            }`}>
              {message}
            </p>
          )}
        </section>

        <GitHubPanel theme={theme} onOpenDocs={onOpenDocs} />
      </div>
    </div>
  );
}

function ZohoMark() {
  return (
    <div className="grid size-12 shrink-0 place-items-center rounded-xl border border-white/10 bg-white p-1 shadow-sm">
      <Image
        src="/zoho-logo.png"
        alt="Zoho logo"
        width={44}
        height={44}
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
  const shouldClean = url.searchParams.has("zoho");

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
