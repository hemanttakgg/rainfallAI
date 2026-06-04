"use client";

import Link from "next/link";
import { FileText, FileUp, Lock, Sparkles,Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Button, buttonVariants } from "@/components/ui/button";
import { useEntitlements } from "@/hooks/use-entitlements";
import { cn } from "@/lib/utils";

type SavedTemplate = {
  id: string;
  name: string;
  fileName?: string | null;
  size: number;
  updatedAt: string;
};

const DOCX_MIME_TYPE = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

export function TemplatesPanel() {
  const { canUploadTemplates, loading } = useEntitlements();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [templates, setTemplates] = useState<SavedTemplate[]>([]);
  const [templateName, setTemplateName] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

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

    setTemplates((current) =>
      current.filter((template) => template.id !== id)
    );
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
    <div className="flex h-full bg-[#080a10] p-6 text-white">
      <div className="grid h-full w-full grid-cols-1 gap-6 lg:grid-cols-[minmax(0,28rem)_1fr]">
        <section className="rounded-lg border border-white/10 bg-white/[0.03] p-6">
          <div className="flex items-start gap-4">
            <div className="grid size-11 shrink-0 place-items-center rounded-lg border border-cyan-300/20 bg-cyan-300/10">
              {canUploadTemplates ? <FileUp className="size-5 text-cyan-200" /> : <Lock className="size-5 text-cyan-200" />}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-white/32">Templates</p>
              <h2 className="mt-2 text-lg font-semibold text-white">
                {loading ? "Checking membership" : canUploadTemplates ? "Save a template" : "Upgrade to save templates"}
              </h2>
              <p className="mt-2 text-sm leading-6 text-white/48">
                {loading
                  ? "Loading your plan before enabling template storage."
                  : canUploadTemplates
                    ? "Saved templates can be selected in Generate Docs to shape the final document."
                    : "Template storage is available on Pro."}
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-4">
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
              className="h-10 w-full rounded-lg border border-white/10 bg-black/20 px-3 text-sm text-white/86 outline-none transition placeholder:text-white/30 focus:border-cyan-300/35 focus:ring-2 focus:ring-cyan-300/10 disabled:opacity-45"
              placeholder="Template name"
            />
            <div className="flex flex-wrap gap-3">
              {loading ? (
                <Button type="button" variant="secondary" disabled>
                  Checking plan
                </Button>
              ) : canUploadTemplates ? (
                <>
                  <Button type="button" variant="secondary" onClick={() => fileInputRef.current?.click()} disabled={saving}>
                    <FileUp className="size-4" />
                    Choose file
                  </Button>
                  <Button type="button" onClick={saveTemplate} disabled={saving || !selectedFile}>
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
            {selectedFile && <p className="text-xs text-white/45">Selected: {selectedFile.name}</p>}
            {status && <p className="text-xs text-cyan-100/75">{status}</p>}
          </div>
        </section>

        <section className="min-h-0 rounded-lg border border-white/10 bg-white/[0.03] p-6">
          <div className="flex items-center gap-3">
            <FileText className="size-5 text-cyan-200" />
            <h2 className="text-base font-semibold text-white">Saved templates</h2>
          </div>
          <div className="mt-5 max-h-[calc(100vh-12rem)] space-y-2 overflow-y-auto">
            {templates.length ? (
              templates.map((template) => (
                <div
  key={template.id}
  className="relative rounded-lg border border-white/10 bg-black/20 px-4 py-3"
>
  <button
    type="button"
    onClick={() => {
  if (confirm(`Delete "${template.name}"?`)) {
    deleteTemplate(template.id);
  }
}}
    className="absolute right-3 top-3 rounded-md p-1 text-white/40 transition hover:bg-red-500/10 hover:text-red-400"
    title="Delete template"
  >
    <Trash2 className="size-4" />
  </button>

  <p className="truncate pr-8 text-sm font-medium text-white">
    {template.name}
  </p>

  <p className="mt-1 text-xs text-white/38">
    {template.fileName || "Template"} -{" "}
    {Math.max(1, Math.round(template.size / 1024)).toLocaleString()} KB
  </p>
</div>
              ))
            ) : (
              <p className="text-sm text-white/42">No saved templates yet.</p>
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
