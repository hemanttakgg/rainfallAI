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
  customViews: JsonObject[];
  warnings: string[];
};

type ZohoCrmScanData = {
  modules: ModuleScan[];
  workflows: JsonObject[];
  workflowConfigurations: JsonObject[];
  customFunctionReferences: JsonObject[];
  customFunctions: JsonObject[];
  automationActions: Record<string, JsonObject[]>;
  apiDirectory: JsonObject[];
};

const AUTOMATION_ACTION_ENDPOINTS = {
  fieldUpdates: "/crm/v8/settings/automation/field_updates",
  emailNotifications: "/crm/v8/settings/automation/email_notifications",
  tasks: "/crm/v8/settings/automation/tasks",
  webhooks: "/crm/v8/settings/automation/webhooks",
} as const;

const CUSTOM_FUNCTION_LIST_ENDPOINTS = [
  { path: "/crm/v8/settings/functions", responseKey: "functions", label: "settings functions" },
  { path: "/crm/v8/settings/custom_functions", responseKey: "custom_functions", label: "custom functions" },
  { path: "/crm/v8/settings/automation/custom_functions", responseKey: "custom_functions", label: "automation custom functions" },
] as const;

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

  if (!modules.length) {
    errors.push("Zoho returned no modules, so the scanner could not inspect CRM metadata. Check OAuth scopes and the connected user's module permissions.");
  }

  const activeModules = modules.filter((crmModule) => typeof crmModule.api_name === "string" && crmModule.api_name);
  const moduleScans: ModuleScan[] = [];

  for (const crmModule of activeModules) {
    const moduleApiName = crmModule.api_name || "";
    const [fields, layouts, relatedLists, customViews] = await Promise.all([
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
      readZohoList<JsonObject>({
        userId,
        path: "/crm/v8/settings/custom_views",
        query: { module: moduleApiName },
        responseKey: "custom_views",
        label: `${moduleApiName} custom views`,
        warnings,
        paginate: true,
      }),
    ]);

    moduleScans.push({
      module: crmModule,
      fields,
      layouts,
      relatedLists,
      customViews,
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
  const customFunctions = await readCustomFunctions(userId, customFunctionReferences, warnings);

  const data: ZohoCrmScanData = {
    modules: moduleScans,
    workflows,
    workflowConfigurations,
    customFunctionReferences,
    customFunctions,
    automationActions,
    apiDirectory,
  };

  const summary = {
    modules: moduleScans.length,
    fields: moduleScans.reduce((total, item) => total + item.fields.length, 0),
    layouts: moduleScans.reduce((total, item) => total + item.layouts.length, 0),
    relatedLists: moduleScans.reduce((total, item) => total + item.relatedLists.length, 0),
    customViews: moduleScans.reduce((total, item) => total + item.customViews.length, 0),
    workflows: workflows.length,
    customFunctions: Math.max(customFunctionReferences.length, customFunctions.length),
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
      paginate: true,
      maxPages: 10,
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

async function readCustomFunctions(
  userId: Types.ObjectId,
  references: JsonObject[],
  warnings: string[]
) {
  const discovered = new Map<string, JsonObject>();
  const endpointWarnings: string[] = [];

  for (const endpoint of CUSTOM_FUNCTION_LIST_ENDPOINTS) {
    const list = await readZohoList<JsonObject>({
      userId,
      path: endpoint.path,
      responseKey: endpoint.responseKey,
      label: endpoint.label,
      warnings: endpointWarnings,
      paginate: true,
      maxPages: 10,
    });

    for (const item of list) mergeFunction(discovered, item, { source: endpoint.path });

    if (list.length) break;
  }

  for (const reference of references) {
    const action = isObject(reference.action) ? reference.action : {};
    mergeFunction(discovered, action, {
      source: "workflow_action",
      workflowId: reference.workflowId,
      workflowName: reference.workflowName,
      module: reference.module,
    });
  }

  if (!discovered.size && endpointWarnings.length) {
    warnings.push(
      `Custom function source code was not returned by Zoho CRM API. Tried read-only function endpoints; latest result: ${endpointWarnings.at(-1)}`
    );
  }

  return [...discovered.values()].map((item) => enrichFunctionCodeMetadata(item));
}

function mergeFunction(
  discovered: Map<string, JsonObject>,
  rawFunction: JsonObject,
  context: JsonObject
) {
  const id = readText(rawFunction.id) || readText(rawFunction.function_id);
  const apiName = readText(rawFunction.api_name) || readText(rawFunction.name);
  const key = id || apiName || stableObjectKey(rawFunction);
  const current = discovered.get(key);
  const nextContext = {
    ...context,
    capturedAt: new Date().toISOString(),
  };

  if (!current) {
    discovered.set(key, {
      id,
      apiName,
      name: readText(rawFunction.name) || readText(rawFunction.display_label) || apiName || id,
      raw: rawFunction,
      references: [nextContext],
    });
    return;
  }

  const references = Array.isArray(current.references) ? current.references : [];
  discovered.set(key, {
    ...current,
    id: readText(current.id) || id,
    apiName: readText(current.apiName) || apiName,
    name: readText(current.name) || readText(rawFunction.name) || readText(rawFunction.display_label),
    raw: mergeObjects(isObject(current.raw) ? current.raw : {}, rawFunction),
    references: [...references, nextContext],
  });
}

function enrichFunctionCodeMetadata(item: JsonObject) {
  const raw = isObject(item.raw) ? item.raw : {};
  const codeMatch = findFunctionCode(raw);

  if (!codeMatch) {
    return {
      ...item,
      sourceCodeReturned: false,
    };
  }

  return {
    ...item,
    sourceCodeReturned: true,
    sourceCodeKey: codeMatch.path,
    sourceCode: codeMatch.code,
    sourceCodeLength: codeMatch.code.length,
  };
}

function findFunctionCode(value: unknown, path = ""): { path: string; code: string } | null {
  if (typeof value === "string") {
    if (looksLikeDelugeCode(path, value)) return { path, code: value };
    return null;
  }

  if (Array.isArray(value)) {
    for (let index = 0; index < value.length; index += 1) {
      const found = findFunctionCode(value[index], `${path}[${index}]`);
      if (found) return found;
    }
    return null;
  }

  if (!isObject(value)) return null;

  for (const [key, nestedValue] of Object.entries(value)) {
    const nextPath = path ? `${path}.${key}` : key;
    const found = findFunctionCode(nestedValue, nextPath);
    if (found) return found;
  }

  return null;
}

function looksLikeDelugeCode(path: string, value: string) {
  const normalizedPath = path.toLowerCase();
  const normalizedValue = value.toLowerCase();
  const keyLooksRelevant =
    normalizedPath.includes("script") ||
    normalizedPath.includes("code") ||
    normalizedPath.includes("source") ||
    normalizedPath.includes("function_body") ||
    normalizedPath.includes("deluge");

  const valueLooksLikeCode =
    value.includes("\n") ||
    value.includes(";") ||
    normalizedValue.includes("zoho.") ||
    normalizedValue.includes("invokeurl") ||
    normalizedValue.includes("return ") ||
    normalizedValue.includes("if(") ||
    normalizedValue.includes("for each");

  return keyLooksRelevant && value.trim().length > 20 && valueLooksLikeCode;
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
  paginate?: boolean;
  maxPages?: number;
}): Promise<T[]> {
  const results: T[] = [];
  const maxPages = input.maxPages ?? 20;
  let page = 1;

  while (true) {
    try {
      const response = await zohoApiRequest<JsonObject>(input.userId, {
        path: input.path,
        query: input.paginate && page > 1 ? { ...input.query, page } : input.query,
      });
      const value = response.data[input.responseKey];

      if (!Array.isArray(value)) {
        input.warnings.push(`Zoho returned no ${page > 1 ? `${input.label} on page ${page}` : input.label}.`);
        return results;
      }

      results.push(...(value.filter(isObject) as T[]));

      if (!input.paginate) return results;

      const info = isObject(response.data.info) ? response.data.info : {};
      const moreRecords = info.more_records === true || info.more_records === "true";
      if (!moreRecords) return results;

      if (page >= maxPages) {
        input.warnings.push(`${input.label}: stopped after ${maxPages} pages to avoid an oversized CRM scan.`);
        return results;
      }

      page += 1;
    } catch (error) {
      input.warnings.push(`${page > 1 ? `${input.label} page ${page}` : input.label}: ${formatZohoScanError(error)}`);
      return results;
    }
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

function mergeObjects(first: JsonObject, second: JsonObject): JsonObject {
  return { ...first, ...second };
}

function stableObjectKey(value: JsonObject) {
  return JSON.stringify(value).slice(0, 200);
}

function formatZohoScanError(error: unknown) {
  if (error instanceof ZohoApiError) {
    const payloadMessage = readZohoErrorPayload(error.payload);
    return [`Zoho API ${error.status}`, payloadMessage].filter(Boolean).join(": ");
  }

  return error instanceof Error ? error.message : "Unknown scan error";
}

function readZohoErrorPayload(payload: unknown): string {
  const candidate = firstZohoErrorObject(payload);
  if (!candidate) return "";

  const code = readText(candidate.code);
  const message = readText(candidate.message);
  const status = readText(candidate.status);
  const details = isObject(candidate.details)
    ? Object.entries(candidate.details)
        .map(([key, value]) => `${key}=${readText(value) || JSON.stringify(value)}`)
        .slice(0, 3)
        .join(", ")
    : "";

  return [code, message, status && status !== message ? status : "", details].filter(Boolean).join(" - ");
}

function firstZohoErrorObject(value: unknown): JsonObject | null {
  if (Array.isArray(value)) {
    for (const item of value) {
      const nested = firstZohoErrorObject(item);
      if (nested) return nested;
    }
    return null;
  }

  if (!isObject(value)) return null;
  if (value.code || value.message || value.status) return value;

  for (const key of ["data", "errors", "error"]) {
    const nested = firstZohoErrorObject(value[key]);
    if (nested) return nested;
  }

  return null;
}
