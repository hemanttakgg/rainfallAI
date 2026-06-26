"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ChevronDown,
  FileText,
  FolderGit2,
  GitPullRequest,
  Link2,
  Loader2,
  LockKeyhole,
  Radar,
  RefreshCcw,
  Trash2,
} from "lucide-react";
import { FaGithub } from "react-icons/fa6";

import { Button } from "@/components/ui/button";
import { useEntitlements } from "@/hooks/use-entitlements";

type GitHubStatus = {
  connected: boolean;
  connection: {
    githubLogin: string;
    avatarUrl: string | null;
    selectedRepository: {
      repositoryId: string;
      fullName: string;
      private: boolean;
      defaultBranch: string;
      htmlUrl: string;
    } | null;
    lastScannedAt: string | null;
  } | null;
  error?: string;
};

type GitHubRepository = {
  repositoryId: string;
  fullName: string;
  private: boolean;
  defaultBranch: string;
  description: string | null;
  language: string | null;
};

type GitHubSnapshotStatus = {
  hasSnapshot: boolean;
  snapshot: {
    repositoryFullName: string;
    summary: {
      repositoryFiles: number;
      sourceFiles: number;
      openPullRequests: number;
      changedFiles: number;
      warnings: number;
    };
    changes: {
      addedFiles: string[];
      changedFiles: string[];
      removedFiles: string[];
    };
    warnings: string[];
    scanErrors: string[];
    scanCompletedAt: string;
  } | null;
  error?: string;
};

type GitHubPanelProps = {
  theme?: "dark" | "light";
  onOpenDocs?: (source?: string, markdown?: string, manualGenerationMode?: boolean) => void;
};

export function GitHubPanel({ theme = "dark", onOpenDocs }: GitHubPanelProps) {
  const [status, setStatus] = useState<GitHubStatus | null>(null);
  const [snapshotStatus, setSnapshotStatus] = useState<GitHubSnapshotStatus | null>(null);
  const [repositories, setRepositories] = useState<GitHubRepository[]>([]);
  const [loading, setLoading] = useState(true);
  const [working, setWorking] = useState<"connect" | "select" | "scan" | "docs" | "disconnect" | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [manageOpen, setManageOpen] = useState(false);
  const { canUseGitHub, loading: entitlementLoading } = useEntitlements();
  const isLight = theme === "light";

  const loadStatus = useCallback(async () => {
    const response = await fetch("/api/integrations/github/status", { cache: "no-store" });
    const data = (await response.json().catch(() => ({}))) as GitHubStatus & { error?: string };
    if (!response.ok) throw new Error(data.error || "Could not load GitHub connection");
    setStatus(data);
    return data;
  }, []);

  const loadSnapshotStatus = useCallback(async () => {
    const response = await fetch("/api/integrations/github/snapshot", { cache: "no-store" });
    const data = (await response.json().catch(() => ({}))) as GitHubSnapshotStatus & { error?: string };
    if (!response.ok) throw new Error(data.error || "Could not load GitHub repository scan");
    setSnapshotStatus(data);
  }, []);

  const loadRepositories = useCallback(async () => {
    const response = await fetch("/api/integrations/github/repositories", { cache: "no-store" });
    const data = (await response.json().catch(() => ({}))) as { repositories?: GitHubRepository[]; error?: string };
    if (!response.ok) throw new Error(data.error || "Could not load GitHub repositories");
    setRepositories(data.repositories ?? []);
  }, []);

  const loadAll = useCallback(async () => {
    try {
      const currentStatus = await loadStatus();
      await Promise.all([
        loadSnapshotStatus(),
        currentStatus.connected ? loadRepositories() : Promise.resolve(),
      ]);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not load GitHub integration");
    } finally {
      setLoading(false);
    }
  }, [loadRepositories, loadSnapshotStatus, loadStatus]);

  useEffect(() => {
    if (entitlementLoading) return;

    const initialMessage = getInitialGitHubMessage();
    if (initialMessage) window.setTimeout(() => setMessage(initialMessage), 0);
    cleanupGitHubQueryParams();

    if (!canUseGitHub) {
      const timeout = window.setTimeout(() => setLoading(false), 0);
      return () => window.clearTimeout(timeout);
    }

    const timeout = window.setTimeout(() => void loadAll(), 0);
    return () => window.clearTimeout(timeout);
  }, [canUseGitHub, entitlementLoading, loadAll]);

  async function connectGitHub() {
    if (!canUseGitHub) {
      setMessage("GitHub repository integration is available on Pro and Pro Yearly plans.");
      return;
    }

    setWorking("connect");
    setMessage(null);
    try {
      const response = await fetch("/api/integrations/github/connect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ redirectPath: "/dashboard" }),
      });
      const data = (await response.json().catch(() => ({}))) as { authorizationUrl?: string; error?: string };
      if (!response.ok || !data.authorizationUrl) throw new Error(data.error || "Could not start GitHub connection");
      window.location.href = data.authorizationUrl;
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not start GitHub connection");
      setWorking(null);
    }
  }

  async function selectRepository(fullName: string) {
    if (!fullName || !canUseGitHub) return;
    setWorking("select");
    setMessage(null);

    try {
      const response = await fetch("/api/integrations/github/repository", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName }),
      });
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) throw new Error(data.error || "Could not select GitHub repository");
      setMessage("Repository selected. Scan it to refresh chat and documentation context.");
      await loadAll();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not select GitHub repository");
    } finally {
      setWorking(null);
    }
  }

  async function scanRepository() {
    if (!status?.connection?.selectedRepository) {
      setMessage("Select a GitHub repository before scanning.");
      return;
    }

    setWorking("scan");
    setMessage(null);
    try {
      const response = await fetch("/api/integrations/github/scan", { method: "POST" });
      const data = (await response.json().catch(() => ({}))) as {
        snapshot?: { summary?: { changedFiles?: number; warnings?: number } };
        error?: string;
      };
      if (!response.ok) throw new Error(data.error || "Could not scan GitHub repository");
      const changed = data.snapshot?.summary?.changedFiles ?? 0;
      const warnings = data.snapshot?.summary?.warnings ?? 0;
      setMessage(
        changed
          ? `Scan completed with ${changed.toLocaleString()} captured-file changes.`
          : warnings
            ? `Scan completed with ${warnings.toLocaleString()} warnings.`
            : "Repository scan completed. Chat and handovers now use the latest source."
      );
      await loadAll();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not scan GitHub repository");
    } finally {
      setWorking(null);
    }
  }

  async function generateDocumentation() {
    setWorking("docs");
    setMessage(null);
    try {
      const response = await fetch("/api/integrations/github/documentation-source", { cache: "no-store" });
      const data = (await response.json().catch(() => ({}))) as { source?: string; error?: string };
      if (!response.ok || !data.source) throw new Error(data.error || "Could not prepare GitHub documentation");
      onOpenDocs?.(data.source, undefined, true);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not prepare GitHub documentation");
    } finally {
      setWorking(null);
    }
  }

  async function disconnectGitHub() {
    if (!window.confirm("Disconnect GitHub and delete its repository scans from Rainfall?")) return;
    setWorking("disconnect");
    setMessage(null);
    try {
      const response = await fetch("/api/integrations/github/disconnect", { method: "DELETE" });
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) throw new Error(data.error || "Could not disconnect GitHub");
      setRepositories([]);
      setSnapshotStatus(null);
      setManageOpen(false);
      setMessage("GitHub disconnected and repository scans removed.");
      await loadAll();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not disconnect GitHub");
    } finally {
      setWorking(null);
    }
  }

  const connected = Boolean(canUseGitHub && status?.connected && status.connection);
  const selectedRepository = status?.connection?.selectedRepository;
  const proLocked = !entitlementLoading && !canUseGitHub;
  const snapshot = snapshotStatus?.snapshot;

  return (
    <section className={`mt-4 shrink-0 overflow-hidden rounded-xl border transition ${
      isLight ? "border-slate-200 bg-white/90 shadow-sm hover:border-slate-300" : "border-white/10 bg-[#0d1017] hover:border-white/15"
    }`}>
      <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
        <div className={`grid size-12 shrink-0 place-items-center rounded-xl border ${
          isLight ? "border-slate-950 bg-slate-950 text-white" : "border-white/15 bg-white text-[#0b0d12]"
        }`}>
          <FaGithub className="size-7" aria-hidden />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className={`text-base font-semibold ${isLight ? "text-slate-950" : "text-white"}`}>GitHub</h3>
            <span className={`inline-flex items-center rounded-md border px-2 py-1 text-[11px] font-semibold ${
              isLight ? "border-cyan-200 bg-cyan-50 text-cyan-700" : "border-cyan-300/20 bg-cyan-300/10 text-cyan-100"
            }`}>Pro</span>
            <span className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-semibold ${
              connected
                ? isLight ? "border-emerald-200 bg-emerald-50 text-emerald-700" : "border-emerald-300/20 bg-emerald-300/10 text-emerald-100"
                : isLight ? "border-slate-200 bg-slate-50 text-slate-500" : "border-white/10 bg-white/[0.04] text-white/45"
            }`}>
              {connected && <CheckCircle2 className="size-3" />}
              {connected ? "Connected" : "Not connected"}
            </span>
          </div>
          <p className={`mt-1 max-w-2xl text-sm leading-6 ${isLight ? "text-slate-600" : "text-white/48"}`}>
            Ground chat, diagrams, and handovers in repository source and pull requests.
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:ml-auto">
          {loading || entitlementLoading ? (
            <Loader2 className={`size-4 animate-spin ${isLight ? "text-slate-400" : "text-white/35"}`} />
          ) : proLocked ? (
            <Link href="/membership#plans" className={`inline-flex h-9 items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold ${isLight ? "bg-slate-950 text-white" : "bg-white text-[#070a10]"}`}>
              <LockKeyhole className="size-4" />Upgrade
            </Link>
          ) : connected ? (
            <>
              {status?.connection?.selectedRepository && (
                <Button type="button" variant="secondary" onClick={scanRepository} disabled={Boolean(working)}>
                  {working === "scan" ? <Loader2 className="size-4 animate-spin" /> : <Radar className="size-4" />}
                  Scan repository
                </Button>
              )}
              <Button
                type="button"
                variant="secondary"
                onClick={generateDocumentation}
                disabled={Boolean(working) || !snapshot || !onOpenDocs}
                title={!snapshot ? "Scan a repository before generating documentation" : undefined}
              >
                {working === "docs" ? <Loader2 className="size-4 animate-spin" /> : <FileText className="size-4" />}
                Generate Docs
              </Button>
              <button
                type="button"
                onClick={() => setManageOpen((current) => !current)}
                className={`inline-flex h-9 items-center justify-center gap-2 rounded-lg border px-4 text-sm font-semibold transition ${isLight ? "border-slate-200 bg-white text-slate-700 hover:bg-slate-50" : "border-white/10 bg-white/[0.05] text-white/72 hover:bg-white/[0.08]"}`}
                aria-expanded={manageOpen}
              >
                Manage
                <ChevronDown className={`size-4 transition-transform ${manageOpen ? "rotate-180" : ""}`} />
              </button>
            </>
          ) : (
            <Button type="button" onClick={connectGitHub} disabled={Boolean(working)}>
              {working === "connect" ? <Loader2 className="size-4 animate-spin" /> : <Link2 className="size-4" />}
              Connect
            </Button>
          )}
        </div>
      </div>

      {connected && (
        <div className={`flex flex-col gap-2 border-t px-5 py-3 text-xs sm:flex-row sm:items-center sm:justify-between ${isLight ? "border-slate-200 bg-slate-50/65 text-slate-500" : "border-white/8 bg-black/15 text-white/38"}`}>
          <div className="flex min-w-0 items-center gap-2">
            <span className={`font-semibold ${isLight ? "text-slate-700" : "text-white/68"}`}>@{status?.connection?.githubLogin}</span>
            <span aria-hidden>•</span>
            <span className="truncate">{selectedRepository?.fullName || "No repository selected"}</span>
          </div>
          <span>{status?.connection?.lastScannedAt ? `Scanned ${new Date(status.connection.lastScannedAt).toLocaleDateString()}` : "Not scanned yet"}</span>
        </div>
      )}

      {connected && manageOpen && (
        <div className={`max-h-[65dvh] overflow-y-auto overscroll-contain border-t p-5 [scrollbar-gutter:stable] ${isLight ? "border-slate-200 bg-slate-50/45" : "border-white/8 bg-black/10"}`}>
          <div className="grid gap-3 sm:grid-cols-2">
            <Info label="GitHub account" value={`@${status?.connection?.githubLogin || "connected"}`} isLight={isLight} />
            <Info label="Last scan" value={status?.connection?.lastScannedAt ? new Date(status.connection.lastScannedAt).toLocaleString() : "Not scanned yet"} isLight={isLight} />
          </div>

          <label className={`mt-4 block rounded-lg border p-3 ${isLight ? "border-slate-200 bg-white" : "border-white/10 bg-[#080b11]"}`}>
            <span className={`text-[11px] font-semibold uppercase tracking-[0.16em] ${isLight ? "text-slate-500" : "text-white/36"}`}>Repository used by Rainfall</span>
            <select
              value={selectedRepository?.fullName || ""}
              onChange={(event) => void selectRepository(event.target.value)}
              disabled={Boolean(working) || loading}
              className={`mt-2 h-10 w-full rounded-md border px-3 text-sm outline-none disabled:opacity-60 ${isLight ? "border-slate-200 bg-white text-slate-900" : "border-white/10 bg-[#05070b] text-white/82"}`}
            >
              <option value="">Select a repository</option>
              {repositories.map((repository) => (
                <option key={repository.repositoryId} value={repository.fullName}>
                  {repository.fullName}{repository.private ? " (private)" : ""}
                </option>
              ))}
            </select>
          </label>

          {selectedRepository && (
            <div className={`mt-4 rounded-lg border p-4 ${isLight ? "border-slate-200 bg-white" : "border-white/10 bg-[#080b11]"}`}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className={`flex items-center gap-2 text-sm font-semibold ${isLight ? "text-slate-900" : "text-white/88"}`}>
                    <FolderGit2 className="size-4 text-cyan-500" />{selectedRepository.fullName}
                  </p>
                  <p className={`mt-1 text-xs ${isLight ? "text-slate-500" : "text-white/42"}`}>
                    Branch: {selectedRepository.defaultBranch} • {selectedRepository.private ? "Private" : "Public"}
                  </p>
                </div>
                <a href={selectedRepository.htmlUrl} target="_blank" rel="noreferrer" className={`text-xs font-semibold ${isLight ? "text-cyan-700" : "text-cyan-200"}`}>Open on GitHub</a>
              </div>
              {snapshot && snapshot.repositoryFullName === selectedRepository.fullName && (
                <div className="mt-4 grid gap-2 sm:grid-cols-4">
                  <Metric label="source files" value={snapshot.summary.sourceFiles} isLight={isLight} />
                  <Metric label="repo files" value={snapshot.summary.repositoryFiles} isLight={isLight} />
                  <Metric label="open PRs" value={snapshot.summary.openPullRequests} isLight={isLight} />
                  <Metric label="changes" value={snapshot.summary.changedFiles} isLight={isLight} />
                </div>
              )}
            </div>
          )}

          <div className={`mt-5 flex flex-col gap-3 border-t pt-4 sm:flex-row sm:items-center ${isLight ? "border-slate-200" : "border-white/8"}`}>
            <Button type="button" variant="secondary" onClick={scanRepository} disabled={Boolean(working) || !selectedRepository}>
              {working === "scan" ? <Loader2 className="size-4 animate-spin" /> : <Radar className="size-4" />}Scan repository
            </Button>
            <Button type="button" variant="secondary" onClick={connectGitHub} disabled={Boolean(working)}>
              {working === "connect" ? <Loader2 className="size-4 animate-spin" /> : <RefreshCcw className="size-4" />}Reconnect
            </Button>
            <div className="sm:ml-auto">
              <Button type="button" variant="danger" onClick={disconnectGitHub} disabled={Boolean(working)}>
                {working === "disconnect" ? <Loader2 className="size-4 animate-spin" /> : <Trash2 className="size-4" />}Disconnect
              </Button>
            </div>
          </div>

          {snapshot?.summary.openPullRequests ? (
            <p className={`mt-4 flex items-center gap-2 text-xs ${isLight ? "text-slate-500" : "text-white/42"}`}>
              <GitPullRequest className="size-3.5" />Chat includes source and open pull request context from the latest scan.
            </p>
          ) : null}
        </div>
      )}

      {proLocked && (
        <div className={`border-t px-5 py-3 text-xs ${isLight ? "border-slate-200 bg-cyan-50 text-cyan-800" : "border-white/8 bg-cyan-300/[0.05] text-cyan-100/65"}`}>
          Repository source, pull-request context, and handovers are included with Pro.
        </div>
      )}

      {message && (
        <p className={`mx-5 mb-4 rounded-lg border px-3 py-2 text-sm ${isLight ? "border-cyan-200 bg-cyan-50 text-cyan-800" : "border-cyan-300/20 bg-cyan-300/10 text-cyan-100"}`}>
          {message}
        </p>
      )}
    </section>
  );
}

function Info({ label, value, isLight }: { label: string; value: string; isLight: boolean }) {
  return (
    <div className={`rounded-lg border px-3 py-2 ${isLight ? "border-slate-200 bg-white" : "border-white/10 bg-[#080b11]"}`}>
      <p className={`text-xs ${isLight ? "text-slate-500" : "text-white/36"}`}>{label}</p>
      <p className={`mt-1 truncate font-medium ${isLight ? "text-slate-900" : "text-white/82"}`}>{value}</p>
    </div>
  );
}

function Metric({ label, value, isLight }: { label: string; value: number; isLight: boolean }) {
  return (
    <div className={`rounded-md px-2 py-1.5 text-xs ${isLight ? "bg-slate-50 text-slate-700" : "bg-white/[0.04] text-white/68"}`}>
      <span className="font-semibold">{value.toLocaleString()}</span> {label}
    </div>
  );
}

function cleanupGitHubQueryParams() {
  const url = new URL(window.location.href);
  if (!url.searchParams.has("github")) return;
  url.searchParams.delete("github");
  url.searchParams.delete("message");
  window.history.replaceState({}, "", url);
}

function getInitialGitHubMessage() {
  const params = new URLSearchParams(window.location.search);
  const result = params.get("github");
  if (result === "connected") return "GitHub connected. Choose a repository, then scan it to ground chat in its source.";
  if (result === "error") return params.get("message") || "GitHub connection failed.";
  return null;
}
