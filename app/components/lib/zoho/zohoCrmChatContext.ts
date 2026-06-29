import type { Types } from "mongoose";

import { getLatestZohoCrmSnapshot } from "@/app/components/lib/zoho/zohoCrmSnapshotRepository";
import {
  applySavedFunctionSources,
  getZohoFunctionSourcesByOrg,
} from "@/app/components/lib/zoho/zohoFunctionSourceRepository";

type JsonObject = Record<string, unknown>;

type SnapshotModule = {
  module?: JsonObject;
  fields?: JsonObject[];
  relatedLists?: JsonObject[];
  customViews?: JsonObject[];
};

const CRM_KEYWORDS = [
  "zoho",
  "crm",
  "coql",
  "module",
  "field",
  "api name",
  "api_name",
  "deluge",
  "delug",
  "function",
  "custom function",
  "workflow",
  "blueprint",
  "layout",
  "related list",
  "related records",
  "relationship",
  "lookup",
  "lead",
  "leads",
  "deal",
  "deals",
  "quote",
  "quotes",
  "contact",
  "contacts",
  "account",
  "accounts",
  "invoice",
  "invoices",
  "sales order",
  "sales orders",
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
    customFunctions?: JsonObject[];
  };
  const savedFunctionSources = await getZohoFunctionSourcesByOrg(userId, snapshot.organizationId);
  data.customFunctions = applySavedFunctionSources(data.customFunctions ?? [], savedFunctionSources);
  const relevantModuleScans = selectRelevantModules(data.modules ?? [], latestUserMessage);
  const lines: string[] = [
    "Rainfall CRM context from the user's latest Zoho CRM scan.",
    `Organization: ${snapshot.organizationName}`,
    `Scan completed at: ${snapshot.scanCompletedAt.toISOString()}`,
    `Totals: ${snapshot.summary.modules} modules, ${snapshot.summary.fields} fields, ${snapshot.summary.customViews ?? 0} custom views, ${snapshot.summary.workflows} workflows, ${snapshot.summary.customFunctions} function references.`,
    "",
    "Use this context when answering Zoho CRM questions. Prefer exact module API names and field API names from this context. If writing Deluge/custom functions, use these API names and mention assumptions instead of inventing fields.",
    "Zoho response rules: return the usable artifact first. For COQL, provide one executable fenced sql query with no ellipses or pseudo-SQL. For Deluge function requests, respond with one short sentence and one fenced deluge code block; do not add Assumptions, Setup notes, Validation checks, or similar sections unless the user asks or a blocker exists. Preserve a user-provided Deluge function signature/wrapper; otherwise use the body style accepted by Zoho custom functions. Use ASCII operators only (!=, ==, <=, >=, &&, ||), no Unicode operators, no ternary expressions, and minimal comments only when necessary. If the user says email on Deals and context does not prove another API name, use Email instead of inventing Deal_Email__c. Avoid unsupported old-record assumptions unless old values are passed in or tracked separately.",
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
        lines.push(`  - ${text(field.field_label) || text(field.display_label) || text(field.api_name) || "Unnamed field"} | API: ${text(field.api_name) || "unknown"} | Type: ${text(field.data_type) || "unknown"} | Required: ${booleanText(field.required)}${formatPickListValues(field.pick_list_values)}`);
      }
    }

    const relatedLists = moduleScan.relatedLists ?? [];
    if (relatedLists.length) {
      lines.push("- Related lists:");
      for (const relatedList of relatedLists.slice(0, 25)) {
        lines.push(`  - ${text(relatedList.display_label) || text(relatedList.api_name) || "Related list"} | API: ${text(relatedList.api_name) || "unknown"}`);
      }
    }

    const customViews = moduleScan.customViews ?? [];
    if (customViews.length) {
      lines.push("- Custom views:");
      for (const customView of customViews.slice(0, 20)) {
        lines.push(`  - ${text(customView.display_value) || text(customView.name) || text(customView.id) || "Unnamed custom view"} | Category: ${text(customView.category) || "unknown"} | System: ${booleanText(customView.system_defined)}`);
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
  const customFunctions = data.customFunctions ?? [];
  if (customFunctions.length) {
    lines.push("", "Custom functions returned by Zoho scan:");
    for (const item of selectRelevantFunctions(customFunctions, latestUserMessage).slice(0, 12)) {
      lines.push(`- ${text(item.name) || text(item.apiName) || text(item.id) || "Custom function"} | API: ${text(item.apiName) || "unknown"} | Source returned: ${item.sourceCodeReturned === true ? "yes" : "no"}`);
      const sourceCode = text(item.sourceCode);
      if (sourceCode) {
        lines.push("  Deluge source:");
        for (const line of sourceCode.split("\n").slice(0, 160)) {
          lines.push(`  ${line}`);
        }
      }
    }
  }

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
        if (normalized.includes(normalizedName)) return total + 5;

        const variants = getNameVariants(normalizedName);
        const variantScore = variants.some((variant) => normalized.includes(variant)) ? 3 : 0;
        const partScore = normalizedName.split(/[_\s-]+/).some((part) => part && normalized.includes(singularize(part))) ? 1 : 0;
        return total + Math.max(variantScore, partScore);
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

function selectRelevantFunctions(functions: JsonObject[], message: string) {
  const normalized = message.toLowerCase();
  const scored = functions
    .map((item) => {
      const names = [
        text(item.name),
        text(item.apiName),
        text(item.id),
      ].filter(Boolean);
      const score = names.reduce((total, name) => {
        const normalizedName = name.toLowerCase();
        return total + (normalized.includes(normalizedName) ? 8 : normalizedName.split(/[_\s-]+/).some((part) => part && normalized.includes(part)) ? 2 : 0);
      }, 0);

      return { item, score };
    })
    .sort((a, b) => b.score - a.score);

  const matched = scored.filter((item) => item.score > 0).map((item) => item.item);
  if (matched.length) return matched;

  return functions.filter((item) => item.sourceCodeReturned === true).slice(0, 8);
}

function getNameVariants(normalizedName: string) {
  const variants = new Set<string>([normalizedName]);
  for (const part of normalizedName.split(/[_\s-]+/)) {
    if (!part) continue;
    variants.add(part);
    variants.add(singularize(part));
  }

  return Array.from(variants).filter((variant) => variant.length >= 3);
}

function singularize(value: string) {
  if (value.endsWith("ies") && value.length > 4) return `${value.slice(0, -3)}y`;
  if (value.endsWith("ses") && value.length > 4) return value.slice(0, -2);
  if (value.endsWith("s") && value.length > 3) return value.slice(0, -1);
  return value;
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

function formatPickListValues(value: unknown) {
  const values = readPickListValues(value);
  if (!values.length) return "";

  const shown = values.slice(0, 20).join(", ");
  const remaining = values.length - 20;
  return ` | Picklist values: ${shown}${remaining > 0 ? `, +${remaining} more` : ""}`;
}

function readPickListValues(value: unknown) {
  if (!Array.isArray(value)) return [];

  return value
    .map((item) => {
      if (typeof item === "string") return item;
      if (!isObject(item)) return "";

      return (
        text(item.display_value) ||
        text(item.actual_value) ||
        text(item.api_name) ||
        text(item.sequence_number)
      );
    })
    .filter(Boolean);
}

function isObject(value: unknown): value is JsonObject {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}
