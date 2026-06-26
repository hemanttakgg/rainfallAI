"use client";

import Link from "next/link";
import { FileText, FileUp, Lock, Sparkles, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Button, buttonVariants } from "@/components/ui/button";
import { useEntitlements } from "@/hooks/use-entitlements";
import { cn } from "@/lib/utils";
import { TEMPLATE_LIBRARY_UPDATED_EVENT } from "@/workspace/templateEvents";

type SavedTemplate = {
  id: string;
  name: string;
  fileName?: string | null;
  size: number;
  updatedAt: string;
};

const DOCX_MIME_TYPE = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

type TemplatesPanelProps = {
  theme?: "dark" | "light";
};

export function TemplatesPanel({ theme = "dark" }: TemplatesPanelProps) {
  const { canUploadTemplates, loading } = useEntitlements();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [templates, setTemplates] = useState<SavedTemplate[]>([]);
  const [templateName, setTemplateName] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const isLight = theme === "light";

  useEffect(() => {
    let active = true;

    async function loadTemplates() {
      const response = await fetch("/api/templates", { cache: "no-store" });
      if (!response.ok) return;

      const data = (await response.json()) as { templates?: SavedTemplate[] };
      if (active) setTemplates(data.templates ?? []);
    }

    void loadTemplates();

    return () => {
      active = false;
    };
  }, []);

  async function deleteTemplate(id: string) {
    try {
      const response = await fetch(`/api/templates/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Failed to delete template");
      }

      setTemplates((current) => current.filter((template) => template.id !== id));
      window.dispatchEvent(new Event(TEMPLATE_LIBRARY_UPDATED_EVENT));
    } catch (error) {
      console.error(error);
      setStatus("Could not delete template");
    }
  }

  async function saveTemplate() {
    if (!selectedFile) {
      setStatus("Choose a template file first.");
      return;
    }

    setSaving(true);
    setStatus(null);

    try {
      const isDocx =
        selectedFile.type === DOCX_MIME_TYPE ||
        selectedFile.name.toLowerCase().endsWith(".docx");
      const filePayload = isDocx
        ? {
            content: "",
            contentBase64: await fileToBase64(selectedFile),
            encoding: "base64",
          }
        : {
            content: await selectedFile.text(),
            contentBase64: "",
            encoding: "text",
          };
      const response = await fetch("/api/templates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: templateName.trim() || selectedFile.name.replace(/\.[^.]+$/, ""),
          ...filePayload,
          fileName: selectedFile.name,
          mimeType: selectedFile.type || null,
          size: selectedFile.size,
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Could not save template");

      setTemplates((current) => [data.template, ...current]);
      window.dispatchEvent(new Event(TEMPLATE_LIBRARY_UPDATED_EVENT));
      setTemplateName("");
      setSelectedFile(null);
      setStatus("Template saved.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Could not save template");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className={`flex h-full min-w-0 overflow-y-auto p-3 pb-20 sm:p-6 md:pb-6 ${
      isLight
        ? "bg-[radial-gradient(circle_at_18%_0%,rgba(34,211,238,0.18),transparent_34%),radial-gradient(circle_at_86%_18%,rgba(16,185,129,0.12),transparent_30%),linear-gradient(135deg,#f8fbff_0%,#f4f8fb_52%,#edf6f8_100%)] text-slate-950"
        : "bg-[#080a10] text-white"
    }`}>
      <div className="mx-auto grid h-auto min-h-full w-full max-w-6xl auto-rows-max grid-cols-1 gap-3 sm:gap-5 lg:h-full lg:grid-cols-[minmax(0,27rem)_1fr]">
        <section className={`rounded-lg border p-4 backdrop-blur-xl sm:p-6 ${
          isLight ? "border-slate-200 bg-white/82 shadow-sm" : "border-white/10 bg-white/[0.04]"
        }`}>
          <div className="flex items-start gap-3 sm:gap-4">
            <div className={`grid size-11 shrink-0 place-items-center rounded-lg border ${
              isLight ? "border-cyan-200 bg-cyan-50" : "border-cyan-300/20 bg-cyan-300/10"
            }`}>
              {canUploadTemplates ? <FileUp className={`size-5 ${isLight ? "text-cyan-700" : "text-cyan-200"}`} /> : <Lock className={`size-5 ${isLight ? "text-cyan-700" : "text-cyan-200"}`} />}
            </div>
            <div className="min-w-0 flex-1">
              <p className={`text-xs font-medium uppercase tracking-[0.18em] ${isLight ? "text-slate-500" : "text-white/32"}`}>Templates</p>
              <h2 className={`mt-2 text-lg font-semibold ${isLight ? "text-slate-950" : "text-white"}`}>
                {loading ? "Checking membership" : canUploadTemplates ? "Save a template" : "Upgrade to save templates"}
              </h2>
              <p className={`mt-2 text-sm leading-6 ${isLight ? "text-slate-600" : "text-white/48"}`}>
                {loading
                  ? "Loading your plan before enabling template storage."
                  : canUploadTemplates
                    ? "Saved templates can be selected in Generate Docs to shape the final document."
                    : "Template storage is available on Pro."}
              </p>
            </div>
          </div>

          <div className={`mt-5 rounded-lg border p-3 sm:mt-6 sm:p-4 ${
            isLight ? "border-slate-200 bg-slate-50/80" : "border-white/10 bg-black/18"
          }`}>
            <input
              ref={fileInputRef}
              type="file"
              className="hidden"
              accept=".txt,.md,.mdx,.json,.yaml,.yml,.html,.docx"
              onChange={(event) => {
                const file = event.target.files?.[0] ?? null;
                setSelectedFile(file);
                setTemplateName(file ? file.name.replace(/\.[^.]+$/, "") : "");
                setStatus(null);
                event.target.value = "";
              }}
            />
            <input
              value={templateName}
              onChange={(event) => setTemplateName(event.target.value)}
              disabled={!canUploadTemplates || saving}
              className={`h-10 w-full rounded-lg border px-3 text-sm outline-none transition focus:border-cyan-300/35 focus:ring-2 focus:ring-cyan-300/10 disabled:opacity-45 ${
                isLight
                  ? "border-slate-200 bg-white/80 text-slate-900 placeholder:text-slate-400"
                  : "border-white/10 bg-black/20 text-white/86 placeholder:text-white/30"
              }`}
              placeholder="Template name"
            />
            <div className="mt-4 flex flex-col gap-2 min-[380px]:flex-row min-[380px]:flex-wrap min-[380px]:gap-3">
              {loading ? (
                <Button type="button" variant="secondary" disabled>
                  Checking plan
                </Button>
              ) : canUploadTemplates ? (
                <>
                  <Button type="button" variant="secondary" onClick={() => fileInputRef.current?.click()} disabled={saving} className="w-full min-[380px]:w-auto">
                    <FileUp className="size-4" />
                    Choose file
                  </Button>
                  <Button type="button" onClick={saveTemplate} disabled={saving || !selectedFile} className="w-full min-[380px]:w-auto">
                    <Sparkles className="size-4" />
                    {saving ? "Saving" : "Save template"}
                  </Button>
                </>
              ) : (
                <Link href="/membership" className={cn(buttonVariants(), "gap-2")}>
                  <Sparkles className="size-4" />
                  Upgrade to Pro
                </Link>
              )}
            </div>
            {selectedFile && <p className={`text-xs ${isLight ? "text-slate-500" : "text-white/45"}`}>Selected: {selectedFile.name}</p>}
            {status && <p className={`text-xs ${isLight ? "text-cyan-700" : "text-cyan-100/75"}`}>{status}</p>}
          </div>
        </section>

        <section className={`min-h-0 rounded-lg border p-4 backdrop-blur-xl sm:p-6 ${
          isLight ? "border-slate-200 bg-white/82 shadow-sm" : "border-white/10 bg-white/[0.04]"
        }`}>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <div className={`grid size-9 place-items-center rounded-lg border ${
                isLight ? "border-cyan-200 bg-cyan-50 text-cyan-700" : "border-cyan-300/20 bg-cyan-300/10 text-cyan-200"
              }`}>
                <FileText className="size-4" />
              </div>
              <div>
                <h2 className={`text-base font-semibold ${isLight ? "text-slate-950" : "text-white"}`}>Saved templates</h2>
                <p className={`mt-1 text-xs ${isLight ? "text-slate-500" : "text-white/38"}`}>
                  Reuse proven document structures across generations.
                </p>
              </div>
            </div>
            <span className={`w-fit rounded-full border px-2.5 py-1 text-xs font-semibold ${
              isLight ? "border-slate-200 bg-slate-50 text-slate-500" : "border-white/10 bg-white/[0.04] text-white/42"
            }`}>
              {templates.length} saved
            </span>
          </div>
          <div className="mt-5 max-h-none space-y-2 overflow-y-auto lg:max-h-[calc(100vh-12rem)]">
            {templates.length ? (
              templates.map((template) => (
                <div
                  key={template.id}
                  className={`relative rounded-lg border px-4 py-3 transition ${
                    isLight ? "border-slate-200 bg-white/86 hover:border-cyan-200" : "border-white/10 bg-black/20 hover:border-cyan-300/20"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      if (confirm(`Delete "${template.name}"?`)) {
                        void deleteTemplate(template.id);
                      }
                    }}
                    className={`absolute right-3 top-3 rounded-md p-1 transition hover:bg-red-500/10 hover:text-red-400 ${
                      isLight ? "text-slate-400" : "text-white/40"
                    }`}
                    title="Delete template"
                  >
                    <Trash2 className="size-4" />
                  </button>

                  <p className={`truncate pr-8 text-sm font-semibold ${isLight ? "text-slate-900" : "text-white"}`}>
                    {template.name}
                  </p>

                  <p className={`mt-1 text-xs ${isLight ? "text-slate-500" : "text-white/38"}`}>
                    {template.fileName || "Template"} -{" "}
                    {Math.max(1, Math.round(template.size / 1024)).toLocaleString()} KB
                  </p>
                </div>
              ))
            ) : (
              <div className={`flex min-h-64 flex-col items-center justify-center rounded-lg border border-dashed px-6 py-10 text-center ${
                isLight ? "border-slate-200 bg-slate-50/70" : "border-white/10 bg-black/16"
              }`}>
                <div className={`grid size-12 place-items-center rounded-lg border ${
                  isLight ? "border-cyan-200 bg-white text-cyan-700" : "border-cyan-300/20 bg-cyan-300/10 text-cyan-200"
                }`}>
                  <FileText className="size-5" />
                </div>
                <p className={`mt-4 text-sm font-semibold ${isLight ? "text-slate-900" : "text-white/82"}`}>
                  No templates saved yet
                </p>
                <p className={`mt-2 max-w-sm text-sm leading-6 ${isLight ? "text-slate-500" : "text-white/42"}`}>
                  Save a DOCX, Markdown, or text template to keep future generated documents consistent.
                </p>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

async function fileToBase64(file: File) {
  const bytes = new Uint8Array(await file.arrayBuffer());
  let binary = "";

  for (let index = 0; index < bytes.length; index += 1) {
    binary += String.fromCharCode(bytes[index]);
  }

  return window.btoa(binary);
}
