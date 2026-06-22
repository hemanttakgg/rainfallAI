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
  layouts?: JsonObject[];
  relatedLists?: JsonObject[];
  customViews?: JsonObject[];
};

export async function buildZohoCrmDocumentationSource(userId: Types.ObjectId) {
  const snapshot = await getLatestZohoCrmSnapshot(userId);

  if (!snapshot) {
    throw new Error("Scan Zoho CRM before generating documentation");
  }

  const data = snapshot.data as {
    modules?: SnapshotModule[];
    workflows?: JsonObject[];
    customFunctionReferences?: JsonObject[];
    customFunctions?: JsonObject[];
    automationActions?: Record<string, JsonObject[]>;
  };
  const savedFunctionSources = await getZohoFunctionSourcesByOrg(userId, snapshot.organizationId);
  data.customFunctions = applySavedFunctionSources(data.customFunctions ?? [], savedFunctionSources);

  const sections: string[] = [
    `Zoho CRM documentation source for ${snapshot.organizationName}`,
    "",
    "Scan summary:",
    `- Modules: ${snapshot.summary.modules}`,
    `- Fields: ${snapshot.summary.fields}`,
    `- Layouts: ${snapshot.summary.layouts}`,
    `- Related lists: ${snapshot.summary.relatedLists}`,
    `- Custom views: ${snapshot.summary.customViews ?? 0}`,
    `- Workflow rules: ${snapshot.summary.workflows}`,
    `- Custom function references: ${snapshot.summary.customFunctions}`,
    `- Custom function source bodies captured: ${(data.customFunctions ?? []).filter((item) => item.sourceCodeReturned === true).length}`,
    `- Automation actions discovered: ${snapshot.summary.automationActions}`,
    `- Scan completed at: ${snapshot.scanCompletedAt.toISOString()}`,
  ];

  if (snapshot.warnings.length) {
    sections.push(
      "",
      "Scanner warnings and API limitations:",
      ...snapshot.warnings.slice(0, 40).map((warning) => `- ${warning}`)
    );
  }

  sections.push("", "Modules, fields, layouts, and relationships:");

  for (const moduleScan of data.modules ?? []) {
    const crmModule = moduleScan.module ?? {};
    const moduleName = text(crmModule.plural_label) || text(crmModule.module_name) || text(crmModule.api_name) || "Unnamed module";
    const apiName = text(crmModule.api_name) || "unknown";

    sections.push(
      "",
      `## Module: ${moduleName}`,
      `- API name: ${apiName}`,
      `- Singular label: ${text(crmModule.singular_label) || "Not provided"}`,
      `- Custom module: ${text(crmModule.generated_type) === "custom" ? "Yes" : "No or not provided"}`,
      `- Blueprint supported: ${booleanText(crmModule.isBlueprintSupported ?? crmModule.is_blueprint_supported)}`,
      `- Convertable: ${booleanText(crmModule.convertable)}`,
      "",
      "Fields:"
    );

    const fields = moduleScan.fields ?? [];
    if (!fields.length) {
      sections.push("- No fields returned by Zoho API.");
    } else {
      for (const field of fields) {
        sections.push(formatField(field));
      }
    }

    sections.push("", "Layouts:");
    const layouts = moduleScan.layouts ?? [];
    if (!layouts.length) {
      sections.push("- No layouts returned by Zoho API.");
    } else {
      for (const layout of layouts) {
        sections.push(
          `- ${text(layout.name) || text(layout.display_label) || "Unnamed layout"} (${text(layout.id) || "no id"})`
        );
      }
    }

    sections.push("", "Related lists / relationships:");
    const relatedLists = moduleScan.relatedLists ?? [];
    if (!relatedLists.length) {
      sections.push("- No related lists returned by Zoho API.");
    } else {
      for (const relatedList of relatedLists) {
        sections.push(
          `- ${text(relatedList.display_label) || text(relatedList.api_name) || "Related list"}: API name ${text(relatedList.api_name) || "unknown"}, module ${text(relatedList.module) || "not provided"}`
        );
      }
    }

    sections.push("", "Custom views:");
    const customViews = moduleScan.customViews ?? [];
    if (!customViews.length) {
      sections.push("- No custom views returned by Zoho API.");
    } else {
      for (const customView of customViews) {
        sections.push(formatCustomView(customView));
      }
    }
  }

  sections.push("", "Workflow rules and automation:");
  const workflows = data.workflows ?? [];
  if (!workflows.length) {
    sections.push("- No workflow rules returned by Zoho API, or workflow scope/access was not granted.");
  } else {
    for (const workflow of workflows) {
      sections.push(
        `- ${text(workflow.name) || "Unnamed workflow"}: module ${text(workflow.module) || "not provided"}, status ${text(workflow.status) || text(workflow.active) || "not provided"}`
      );
    }
  }

  const customFunctions = data.customFunctions ?? [];
  sections.push("", "Custom functions:");
  if (!customFunctions.length) {
    sections.push("- No custom function source records were returned by Zoho CRM API.");
  } else {
    for (const item of customFunctions) {
      sections.push(
        `- ${text(item.name) || text(item.apiName) || text(item.id) || "Custom function"}: API name ${text(item.apiName) || "unknown"}, source code returned ${item.sourceCodeReturned === true ? "Yes" : "No"}`
      );
      const sourceCode = text(item.sourceCode);
      if (sourceCode) {
        sections.push("  Deluge source:");
        sections.push(indent(fencedCode(sourceCode, "deluge"), "  "));
      }
    }

  }

  const customFunctionReferences = data.customFunctionReferences ?? [];
  sections.push("", "Custom functions referenced by workflows:");
  if (!customFunctionReferences.length) {
    sections.push(
      "- No custom function actions were returned in workflow details. This may mean no functions are configured, the user lacks workflow/action permission, or Zoho did not expose the function internals through the CRM API."
    );
  } else {
    for (const reference of customFunctionReferences) {
      const action = isObject(reference.action) ? reference.action : {};
      sections.push(
        `- ${text(action.name) || text(action.display_label) || text(action.id) || "Custom function"}: workflow ${text(reference.workflowName) || "unknown"}, module ${text(reference.module) || "unknown"}, action type ${text(action.type) || text(action.api_name) || "function"}`
      );
    }
  }

  const automationActions = data.automationActions ?? {};
  for (const [actionType, actions] of Object.entries(automationActions)) {
    sections.push("", `${humanize(actionType)}:`);
    if (!actions.length) {
      sections.push("- No actions returned.");
      continue;
    }

    for (const action of actions) {
      sections.push(`- ${text(action.name) || text(action.display_label) || "Unnamed action"}`);
    }
  }

  sections.push(
    "",
    "Documentation generation instructions:",
    "- Generate complete CRM documentation from this source.",
    "- Include an executive overview, module inventory, field dictionary, layout summary, custom views, relationship map, workflow and automation summary, and scanner limitations.",
    "- Do not invent fields, workflows, blueprints, or functions that are not present in the source.",
    "- Where Zoho did not expose details, call that out as an API or permission limitation."
  );

  return sections.join("\n");
}

export async function buildZohoCrmDocumentationMarkdown(userId: Types.ObjectId) {
  const snapshot = await getLatestZohoCrmSnapshot(userId);

  if (!snapshot) {
    throw new Error("Scan Zoho CRM before generating documentation");
  }

  const data = snapshot.data as {
    modules?: SnapshotModule[];
    workflows?: JsonObject[];
    customFunctionReferences?: JsonObject[];
    customFunctions?: JsonObject[];
    automationActions?: Record<string, JsonObject[]>;
  };
  const savedFunctionSources = await getZohoFunctionSourcesByOrg(userId, snapshot.organizationId);
  data.customFunctions = applySavedFunctionSources(data.customFunctions ?? [], savedFunctionSources);
  const lines: string[] = [
    `# Zoho CRM Documentation: ${snapshot.organizationName}`,
    "",
    "## Executive Summary",
    "",
    `This document was generated from a Zoho CRM metadata scan completed on ${snapshot.scanCompletedAt.toISOString()}.`,
    "",
    `- Modules scanned: ${snapshot.summary.modules}`,
    `- Fields scanned: ${snapshot.summary.fields}`,
    `- Layouts scanned: ${snapshot.summary.layouts}`,
    `- Related lists scanned: ${snapshot.summary.relatedLists}`,
    `- Custom views scanned: ${snapshot.summary.customViews ?? 0}`,
    `- Workflow rules scanned: ${snapshot.summary.workflows}`,
    `- Custom function references found: ${snapshot.summary.customFunctions}`,
    `- Custom function source bodies captured: ${(data.customFunctions ?? []).filter((item) => item.sourceCodeReturned === true).length}`,
    `- Automation actions discovered: ${snapshot.summary.automationActions}`,
  ];

  if (snapshot.warnings.length) {
    lines.push("", "## Scanner Warnings", "");
    for (const warning of snapshot.warnings) lines.push(`- ${warning}`);
  }

  lines.push("", "## Module Inventory", "");

  for (const moduleScan of data.modules ?? []) {
    const crmModule = moduleScan.module ?? {};
    const moduleName = text(crmModule.plural_label) || text(crmModule.module_name) || text(crmModule.api_name) || "Unnamed module";
    const apiName = text(crmModule.api_name) || "unknown";

    lines.push(
      `### ${moduleName}`,
      "",
      `- API name: ${apiName}`,
      `- Singular label: ${text(crmModule.singular_label) || "Not provided"}`,
      `- Custom module: ${text(crmModule.generated_type) === "custom" ? "Yes" : "No or not provided"}`,
      `- Blueprint supported: ${booleanText(crmModule.isBlueprintSupported ?? crmModule.is_blueprint_supported)}`,
      `- Fields: ${(moduleScan.fields ?? []).length}`,
      `- Layouts: ${(moduleScan.layouts ?? []).length}`,
      `- Related lists: ${(moduleScan.relatedLists ?? []).length}`,
      `- Custom views: ${(moduleScan.customViews ?? []).length}`,
      "",
      "#### Field Dictionary",
      ""
    );

    const fields = moduleScan.fields ?? [];
    if (!fields.length) {
      lines.push("- No fields returned by Zoho API.");
    } else {
      for (const field of fields) lines.push(formatField(field));
    }

    lines.push("", "#### Layouts", "");
    const layouts = moduleScan.layouts ?? [];
    if (!layouts.length) {
      lines.push("- No layouts returned by Zoho API.");
    } else {
      for (const layout of layouts) {
        lines.push(`- ${text(layout.name) || text(layout.display_label) || "Unnamed layout"} (${text(layout.id) || "no id"})`);
      }
    }

    lines.push("", "#### Related Lists And Relationships", "");
    const relatedLists = moduleScan.relatedLists ?? [];
    if (!relatedLists.length) {
      lines.push("- No related lists returned by Zoho API.");
    } else {
      for (const relatedList of relatedLists) {
        lines.push(
          `- ${text(relatedList.display_label) || text(relatedList.api_name) || "Related list"}: API name ${text(relatedList.api_name) || "unknown"}, module ${text(relatedList.module) || "not provided"}`
        );
      }
    }

    lines.push("", "#### Custom Views", "");
    const customViews = moduleScan.customViews ?? [];
    if (!customViews.length) {
      lines.push("- No custom views returned by Zoho API.");
    } else {
      for (const customView of customViews) lines.push(formatCustomView(customView));
    }

    lines.push("");
  }

  lines.push("## Workflow Rules", "");
  const workflows = data.workflows ?? [];
  if (!workflows.length) {
    lines.push("- No workflow rules returned by Zoho API, or workflow scope/access was not granted.");
  } else {
    for (const workflow of workflows) lines.push(formatWorkflow(workflow));
  }

  lines.push("", "## Custom Functions", "");
  const customFunctions = data.customFunctions ?? [];
  if (!customFunctions.length) {
    lines.push("- No custom function source records were returned by Zoho CRM API.");
  } else {
    for (const item of customFunctions) {
      lines.push(
        `### ${text(item.name) || text(item.apiName) || text(item.id) || "Custom function"}`,
        "",
        `- API name: ${text(item.apiName) || "unknown"}`,
        `- Source code returned: ${item.sourceCodeReturned === true ? "Yes" : "No"}`,
        ""
      );

      const sourceCode = text(item.sourceCode);
      if (sourceCode) lines.push("```deluge", sourceCode, "```", "");
    }
  }

  lines.push("", "## Custom Function References", "");
  const customFunctionReferences = data.customFunctionReferences ?? [];
  if (!customFunctionReferences.length) {
    lines.push("- No custom function actions were returned in workflow details.");
  } else {
    for (const reference of customFunctionReferences) {
      const action = isObject(reference.action) ? reference.action : {};
      lines.push(
        `- ${text(action.name) || text(action.display_label) || text(action.id) || "Custom function"}: workflow ${text(reference.workflowName) || "unknown"}, module ${text(reference.module) || "unknown"}, action type ${text(action.type) || text(action.api_name) || "function"}`
      );
    }
  }

  lines.push("", "## Automation Actions", "");
  for (const [actionType, actions] of Object.entries(data.automationActions ?? {})) {
    lines.push(`### ${humanize(actionType)}`, "");

    if (!actions.length) {
      lines.push("- No actions returned.", "");
      continue;
    }

    for (const action of actions) lines.push(`- ${text(action.name) || text(action.display_label) || "Unnamed action"}`);
    lines.push("");
  }

  lines.push(
    "## Known Limitations",
    "",
    "- This document is generated from metadata that Zoho exposes through the connected user's CRM API permissions.",
    "- If Deluge source code or some automation internals are not present, Zoho did not return them through the scanned API responses.",
    "- Reconnect Zoho CRM after scope changes, then scan again to refresh metadata."
  );

  return lines.join("\n");
}

function formatField(field: JsonObject) {
  const label = text(field.field_label) || text(field.display_label) || text(field.api_name) || "Unnamed field";
  const details = [
    `API name: ${text(field.api_name) || "unknown"}`,
    `type: ${text(field.data_type) || "unknown"}`,
    `required: ${booleanText(field.required)}`,
    `custom: ${booleanText(field.custom_field)}`,
    `unique: ${booleanText(field.unique)}`,
  ];

  const pickListValues = formatPickListValues(field.pick_list_values);

  return `- ${label} (${details.join(", ")}${pickListValues})`;
}

function formatCustomView(customView: JsonObject) {
  const label = text(customView.display_value) || text(customView.name) || text(customView.id) || "Unnamed custom view";
  const details = [
    `ID: ${text(customView.id) || "unknown"}`,
    `category: ${text(customView.category) || "unknown"}`,
    `system defined: ${booleanText(customView.system_defined)}`,
    `default: ${booleanText(customView.default)}`,
  ];

  return `- ${label} (${details.join(", ")})`;
}

function formatPickListValues(value: unknown) {
  const values = readPickListValues(value);
  if (!values.length) return "";

  const shown = values.slice(0, 30).join(", ");
  const remaining = values.length - 30;
  return `, picklist values: ${shown}${remaining > 0 ? `, +${remaining} more` : ""}`;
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

function formatWorkflow(workflow: JsonObject) {
  const moduleName = text(workflow.module) || text(isObject(workflow.module) ? workflow.module.api_name : "") || "not provided";
  const status = text(workflow.status) || text(workflow.active) || "not provided";
  const name = text(workflow.name) || "Unnamed workflow";

  return `- ${name}: module ${moduleName}, status ${status}`;
}

function text(value: unknown) {
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  if (value && typeof value === "object" && "api_name" in value) {
    const apiName = (value as { api_name?: unknown }).api_name;
    return typeof apiName === "string" ? apiName : "";
  }

  return "";
}

function booleanText(value: unknown) {
  if (typeof value === "boolean") return value ? "Yes" : "No";
  return "Not provided";
}

function humanize(value: string) {
  return value.replace(/([A-Z])/g, " $1").replace(/_/g, " ").trim();
}

function fencedCode(value: string, language: string) {
  return `\`\`\`${language}\n${value}\n\`\`\``;
}

function indent(value: string, prefix: string) {
  return value
    .split("\n")
    .map((line) => `${prefix}${line}`)
    .join("\n");
}

function isObject(value: unknown): value is JsonObject {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}
