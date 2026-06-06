import type { Types } from "mongoose";

import {
  createZohoCrmSnapshot,
  getLatestZohoCrmSnapshot,
} from "@/app/components/lib/zoho/zohoCrmSnapshotRepository";
import { getZohoConnectionByUserId } from "@/app/components/lib/zoho/zohoConnectionRepository";
import { zohoApiRequest, ZohoApiError } from "@/app/components/lib/zoho/zohoApiClient";
import type { IZohoCrmSnapshotDocument } from "@/app/models/ZohoCrmSnapshot";

type JsonObject = Record<string, unknown>;

type ZohoModule = JsonObject & {
  api_name?: string;
  module_name?: string;
  singular_label?: string;
  plural_label?: string;
};

type ModuleScan = {
  module: ZohoModule;
  fields: JsonObject[];
  layouts: JsonObject[];
  relatedLists: JsonObject[];
  warnings: string[];
};

type ZohoCrmScanData = {
  modules: ModuleScan[];
  workflows: JsonObject[];
  workflowConfigurations: JsonObject[];
  customFunctionReferences: JsonObject[];
  automationActions: Record<string, JsonObject[]>;
  apiDirectory: JsonObject[];
};

const AUTOMATION_ACTION_ENDPOINTS = {
  fieldUpdates: "/crm/v8/settings/automation/field_updates",
  emailNotifications: "/crm/v8/settings/automation/email_notifications",
  tasks: "/crm/v8/settings/automation/tasks",
  webhooks: "/crm/v8/settings/automation/webhooks",
} as const;

export async function scanZohoCrm(userId: Types.ObjectId): Promise<IZohoCrmSnapshotDocument> {
  const scanStartedAt = new Date();
  const connection = await getZohoConnectionByUserId(userId);

  if (!connection || connection.status !== "connected") {
    throw new Error("Zoho CRM is not connected");
  }

  const warnings: string[] = [];
  const errors: string[] = [];

  const modules = await readZohoList<ZohoModule>({
    userId,
    path: "/crm/v8/settings/modules",
    responseKey: "modules",
    label: "modules",
    warnings,
  });

  const activeModules = modules.filter((crmModule) => typeof crmModule.api_name === "string" && crmModule.api_name);
  const moduleScans: ModuleScan[] = [];

  for (const crmModule of activeModules) {
    const moduleApiName = crmModule.api_name || "";
    const [fields, layouts, relatedLists] = await Promise.all([
      readZohoList<JsonObject>({
        userId,
        path: "/crm/v8/settings/fields",
        query: { module: moduleApiName },
        responseKey: "fields",
        label: `${moduleApiName} fields`,
        warnings,
      }),
      readZohoList<JsonObject>({
        userId,
        path: "/crm/v8/settings/layouts",
        query: { module: moduleApiName },
        responseKey: "layouts",
        label: `${moduleApiName} layouts`,
        warnings,
      }),
      readZohoList<JsonObject>({
        userId,
        path: "/crm/v8/settings/related_lists",
        query: { module: moduleApiName },
        responseKey: "related_lists",
        label: `${moduleApiName} related lists`,
        warnings,
      }),
    ]);

    moduleScans.push({
      module: crmModule,
      fields,
      layouts,
      relatedLists,
      warnings: [],
    });
  }

  const [workflows, workflowConfigurations, apiDirectory, automationActions] = await Promise.all([
    readWorkflowRules(userId, activeModules, warnings),
    readWorkflowConfigurations(userId, activeModules, warnings),
    readZohoList<JsonObject>({
      userId,
      path: "/crm/v8/__apis",
      responseKey: "apis",
      label: "API directory",
      warnings,
    }),
    readAutomationActions(userId, warnings),
  ]);
  const customFunctionReferences = extractCustomFunctionReferences(workflows);

  const data: ZohoCrmScanData = {
    modules: moduleScans,
    workflows,
    workflowConfigurations,
    customFunctionReferences,
    automationActions,
    apiDirectory,
  };

  const summary = {
    modules: moduleScans.length,
    fields: moduleScans.reduce((total, item) => total + item.fields.length, 0),
    layouts: moduleScans.reduce((total, item) => total + item.layouts.length, 0),
    relatedLists: moduleScans.reduce((total, item) => total + item.relatedLists.length, 0),
    workflows: workflows.length,
    customFunctions: customFunctionReferences.length,
    automationActions: Object.values(automationActions).reduce((total, item) => total + item.length, 0),
    warnings: warnings.length,
  };

  return createZohoCrmSnapshot({
    userId,
    zohoConnectionId: connection._id,
    organizationId: connection.organizationId,
    organizationName: connection.organizationName,
    status: errors.length ? "failed" : "completed",
    summary,
    data,
    warnings,
    scanErrors: errors,
    scanStartedAt,
    scanCompletedAt: new Date(),
  });
}

export async function getZohoCrmSnapshotStatus(userId: Types.ObjectId) {
  const snapshot = await getLatestZohoCrmSnapshot(userId);

  if (!snapshot) {
    return {
      hasSnapshot: false,
      snapshot: null,
    };
  }

  return {
    hasSnapshot: true,
    snapshot: {
      id: snapshot._id.toString(),
      organizationName: snapshot.organizationName,
      status: snapshot.status,
      summary: snapshot.summary,
      warnings: snapshot.warnings,
      scanErrors: snapshot.scanErrors,
      scanStartedAt: snapshot.scanStartedAt.toISOString(),
      scanCompletedAt: snapshot.scanCompletedAt.toISOString(),
    },
  };
}

async function readWorkflowRules(
  userId: Types.ObjectId,
  modules: ZohoModule[],
  warnings: string[]
) {
  const allRules: JsonObject[] = [];
  const includeInnerDetails = [
    "conditions",
    "conditions.instant_actions",
    "conditions.criteria_details",
    "conditions.scheduled_actions",
  ].join(",");

  for (const crmModule of modules) {
    const moduleApiName = crmModule.api_name;
    if (!moduleApiName) continue;

    const rules = await readZohoList<JsonObject>({
      userId,
      path: "/crm/v8/settings/automation/workflow_rules",
      query: {
        module: moduleApiName,
        include_inner_details: includeInnerDetails,
        per_page: 200,
      },
      responseKey: "workflow_rules",
      label: `${moduleApiName} workflow rules`,
      warnings,
    });

    allRules.push(...rules);
  }

  return allRules;
}

async function readWorkflowConfigurations(
  userId: Types.ObjectId,
  modules: ZohoModule[],
  warnings: string[]
) {
  const selectedModules = modules.slice(0, 25);
  const configs: JsonObject[] = [];

  for (const crmModule of selectedModules) {
    const moduleApiName = crmModule.api_name;
    if (!moduleApiName) continue;

    const moduleConfigs = await readZohoList<JsonObject>({
      userId,
      path: "/crm/v8/workflow_configurations",
      query: { module: moduleApiName },
      responseKey: "workflow_configurations",
      label: `${moduleApiName} workflow configurations`,
      warnings,
    });

    configs.push(...moduleConfigs.map((config) => ({ ...config, module: moduleApiName })));
  }

  return configs;
}

async function readAutomationActions(userId: Types.ObjectId, warnings: string[]) {
  const result: Record<string, JsonObject[]> = {};

  await Promise.all(
    Object.entries(AUTOMATION_ACTION_ENDPOINTS).map(async ([key, path]) => {
      result[key] = await readZohoList<JsonObject>({
        userId,
        path,
        responseKey: key,
        label: `${key} automation actions`,
        warnings,
      });
    })
  );

  return result;
}

function extractCustomFunctionReferences(workflows: JsonObject[]) {
  const references: JsonObject[] = [];

  for (const workflow of workflows) {
    collectFunctionActions(workflow, references, {
      workflowId: readText(workflow.id),
      workflowName: readText(workflow.name),
      module: readNestedApiName(workflow.module),
    });
  }

  return references;
}

function collectFunctionActions(value: unknown, references: JsonObject[], context: JsonObject) {
  if (Array.isArray(value)) {
    for (const item of value) collectFunctionActions(item, references, context);
    return;
  }

  if (!isObject(value)) return;

  const actionType = readText(value.type) || readText(value.api_name);
  const normalizedActionType = actionType.toLowerCase();
  const looksLikeFunction =
    normalizedActionType === "functions" ||
    normalizedActionType === "function" ||
    normalizedActionType === "custom_functions" ||
    normalizedActionType.includes("function");

  if (looksLikeFunction) {
    references.push({
      ...context,
      action: value,
    });
  }

  for (const nestedValue of Object.values(value)) {
    collectFunctionActions(nestedValue, references, context);
  }
}

async function readZohoList<T extends JsonObject>(input: {
  userId: Types.ObjectId;
  path: string;
  query?: Record<string, string | number | boolean | undefined>;
  responseKey: string;
  label: string;
  warnings: string[];
}): Promise<T[]> {
  try {
    const response = await zohoApiRequest<JsonObject>(input.userId, {
      path: input.path,
      query: input.query,
    });
    const value = response.data[input.responseKey];

    if (Array.isArray(value)) return value.filter(isObject) as T[];

    input.warnings.push(`Zoho returned no ${input.label}.`);
    return [];
  } catch (error) {
    input.warnings.push(`${input.label}: ${formatZohoScanError(error)}`);
    return [];
  }
}

function isObject(value: unknown): value is JsonObject {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function readText(value: unknown) {
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  return "";
}

function readNestedApiName(value: unknown) {
  if (isObject(value)) return readText(value.api_name);
  return "";
}

function formatZohoScanError(error: unknown) {
  if (error instanceof ZohoApiError) {
    return `Zoho API ${error.status}`;
  }

  return error instanceof Error ? error.message : "Unknown scan error";
}
