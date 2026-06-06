import type { Types } from "mongoose";

import { getLatestZohoCrmSnapshot } from "@/app/components/lib/zoho/zohoCrmSnapshotRepository";

type JsonObject = Record<string, unknown>;

type SnapshotModule = {
  module?: JsonObject;
  fields?: JsonObject[];
  relatedLists?: JsonObject[];
};

const CRM_KEYWORDS = [
  "zoho",
  "crm",
  "module",
  "field",
  "api name",
  "api_name",
  "deluge",
  "function",
  "workflow",
  "blueprint",
  "layout",
  "related list",
  "relationship",
  "lead",
  "deal",
  "contact",
  "account",
];

const MAX_CONTEXT_CHARS = 52000;

export async function buildZohoCrmChatContext(userId: Types.ObjectId, latestUserMessage: string) {
  if (!isCrmQuestion(latestUserMessage)) return null;

  const snapshot = await getLatestZohoCrmSnapshot(userId);
  if (!snapshot) return null;

  const data = snapshot.data as {
    modules?: SnapshotModule[];
    workflows?: JsonObject[];
    customFunctionReferences?: JsonObject[];
  };
  const relevantModuleScans = selectRelevantModules(data.modules ?? [], latestUserMessage);
  const lines: string[] = [
    "Rainfall CRM context from the user's latest Zoho CRM scan.",
    `Organization: ${snapshot.organizationName}`,
    `Scan completed at: ${snapshot.scanCompletedAt.toISOString()}`,
    `Totals: ${snapshot.summary.modules} modules, ${snapshot.summary.fields} fields, ${snapshot.summary.workflows} workflows, ${snapshot.summary.customFunctions} function references.`,
    "",
    "Use this context when answering Zoho CRM questions. Prefer exact module API names and field API names from this context. If writing Deluge/custom functions, use these API names and mention assumptions instead of inventing fields.",
    "",
    "Relevant modules and fields:",
  ];

  for (const moduleScan of relevantModuleScans) {
    const crmModule = moduleScan.module ?? {};
    const moduleName = text(crmModule.plural_label) || text(crmModule.module_name) || text(crmModule.api_name) || "Unnamed module";
    const apiName = text(crmModule.api_name) || "unknown";

    lines.push("", `Module: ${moduleName}`, `- API name: ${apiName}`);

    const fields = moduleScan.fields ?? [];
    if (fields.length) {
      lines.push("- Fields:");
      for (const field of fields) {
        lines.push(`  - ${text(field.field_label) || text(field.display_label) || text(field.api_name) || "Unnamed field"} | API: ${text(field.api_name) || "unknown"} | Type: ${text(field.data_type) || "unknown"} | Required: ${booleanText(field.required)}`);
      }
    }

    const relatedLists = moduleScan.relatedLists ?? [];
    if (relatedLists.length) {
      lines.push("- Related lists:");
      for (const relatedList of relatedLists.slice(0, 25)) {
        lines.push(`  - ${text(relatedList.display_label) || text(relatedList.api_name) || "Related list"} | API: ${text(relatedList.api_name) || "unknown"}`);
      }
    }
  }

  const workflows = data.workflows ?? [];
  if (workflows.length) {
    lines.push("", "Workflow references:");
    for (const workflow of workflows.slice(0, 80)) {
      lines.push(`- ${text(workflow.name) || "Unnamed workflow"} | Module: ${text(workflow.module) || textFromApiObject(workflow.module) || "unknown"} | Status: ${text(workflow.status) || text(workflow.active) || "unknown"}`);
    }
  }

  const functionReferences = data.customFunctionReferences ?? [];
  if (functionReferences.length) {
    lines.push("", "Custom function references returned by Zoho workflow details:");
    for (const reference of functionReferences.slice(0, 80)) {
      const action = isObject(reference.action) ? reference.action : {};
      lines.push(`- ${text(action.name) || text(action.display_label) || text(action.id) || "Custom function"} | Workflow: ${text(reference.workflowName) || "unknown"} | Module: ${text(reference.module) || "unknown"}`);
    }
  }

  const context = lines.join("\n");
  return context.length > MAX_CONTEXT_CHARS
    ? `${context.slice(0, MAX_CONTEXT_CHARS)}\n\n[CRM context truncated. Ask for a specific module for more precise output.]`
    : context;
}

function isCrmQuestion(message: string) {
  const normalized = message.toLowerCase();
  return CRM_KEYWORDS.some((keyword) => normalized.includes(keyword));
}

function selectRelevantModules(modules: SnapshotModule[], message: string) {
  const normalized = message.toLowerCase();
  const scored = modules
    .map((moduleScan) => {
      const crmModule = moduleScan.module ?? {};
      const names = [
        text(crmModule.api_name),
        text(crmModule.module_name),
        text(crmModule.plural_label),
        text(crmModule.singular_label),
      ].filter(Boolean);
      const score = names.reduce((total, name) => {
        const normalizedName = name.toLowerCase();
        return total + (normalized.includes(normalizedName) ? 5 : normalizedName.split(/[_\s-]+/).some((part) => part && normalized.includes(part)) ? 1 : 0);
      }, 0);

      return { moduleScan, score };
    })
    .sort((a, b) => b.score - a.score);

  const matched = scored.filter((item) => item.score > 0).map((item) => item.moduleScan);
  if (matched.length) return matched.slice(0, 8);

  return modules
    .filter((moduleScan) => {
      const crmModule = moduleScan.module ?? {};
      const generatedType = text(crmModule.generated_type);
      return generatedType === "default" || generatedType === "";
    })
    .slice(0, 20);
}

function text(value: unknown) {
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  return "";
}

function textFromApiObject(value: unknown) {
  if (!isObject(value)) return "";
  return text(value.api_name) || text(value.name);
}

function booleanText(value: unknown) {
  if (typeof value === "boolean") return value ? "Yes" : "No";
  return "Unknown";
}

function isObject(value: unknown): value is JsonObject {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}
