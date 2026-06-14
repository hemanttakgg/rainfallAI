import type { Types } from "mongoose";

import { connectDB } from "@/app/components/lib/mongodb";
import { getLatestZohoCrmSnapshot } from "@/app/components/lib/zoho/zohoCrmSnapshotRepository";
import ZohoFunctionSource from "@/app/models/ZohoFunctionSource";

type JsonObject = Record<string, unknown>;

export type DetectedZohoFunction = {
  functionKey: string;
  functionName: string;
  apiName: string | null;
  sourceCodeReturned: boolean;
  savedSourceCode: string | null;
  savedSourceUpdatedAt: string | null;
};

export function normalizeFunctionKey(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

export async function listDetectedZohoFunctions(userId: Types.ObjectId) {
  const snapshot = await getLatestZohoCrmSnapshot(userId);
  if (!snapshot) return { snapshot: null, functions: [] as DetectedZohoFunction[] };

  await connectDB();

  const data = snapshot.data as {
    customFunctions?: JsonObject[];
    customFunctionReferences?: JsonObject[];
  };
  const detected = new Map<string, DetectedZohoFunction>();

  for (const item of data.customFunctions ?? []) {
    addDetectedFunction(detected, {
      name: text(item.name) || text(item.apiName) || text(item.id),
      apiName: text(item.apiName),
      sourceCodeReturned: item.sourceCodeReturned === true,
    });
  }

  for (const reference of data.customFunctionReferences ?? []) {
    const action = isObject(reference.action) ? reference.action : {};
    addDetectedFunction(detected, {
      name: text(action.name) || text(action.display_label) || text(action.id),
      apiName: text(action.api_name),
      sourceCodeReturned: false,
    });
  }

  const saved = await ZohoFunctionSource.find({
    userId,
    organizationId: snapshot.organizationId,
  }).lean();
  const savedByKey = new Map(saved.map((item) => [item.functionKey, item]));

  for (const item of detected.values()) {
    const savedSource = savedByKey.get(item.functionKey);
    if (!savedSource) continue;

    item.savedSourceCode = savedSource.sourceCode;
    item.savedSourceUpdatedAt = savedSource.updatedAt.toISOString();
  }

  return {
    snapshot,
    functions: [...detected.values()].sort((first, second) =>
      first.functionName.localeCompare(second.functionName)
    ),
  };
}

export async function upsertZohoFunctionSource(input: {
  userId: Types.ObjectId;
  organizationId: string;
  functionName: string;
  apiName?: string | null;
  sourceCode: string;
}) {
  await connectDB();
  const functionKey = normalizeFunctionKey(input.apiName || input.functionName);

  return ZohoFunctionSource.findOneAndUpdate(
    {
      userId: input.userId,
      organizationId: input.organizationId,
      functionKey,
    },
    {
      $set: {
        functionName: input.functionName,
        apiName: input.apiName || null,
        sourceCode: input.sourceCode,
      },
      $setOnInsert: {
        userId: input.userId,
        organizationId: input.organizationId,
        functionKey,
      },
    },
    { upsert: true, new: true, runValidators: true }
  );
}

export async function getZohoFunctionSourcesByOrg(userId: Types.ObjectId, organizationId: string) {
  await connectDB();
  return ZohoFunctionSource.find({ userId, organizationId }).lean();
}

export async function deleteZohoFunctionSourcesForUser(userId: Types.ObjectId) {
  await connectDB();
  return ZohoFunctionSource.deleteMany({ userId });
}

export function applySavedFunctionSources(
  customFunctions: JsonObject[],
  sources: Array<{ functionKey: string; sourceCode: string; functionName: string; apiName?: string | null }>
) {
  const result = [...customFunctions];
  const byKey = new Map<string, JsonObject>();

  for (const item of result) {
    const key = normalizeFunctionKey(text(item.apiName) || text(item.name) || text(item.id));
    if (key) byKey.set(key, item);
  }

  for (const source of sources) {
    const key = source.functionKey;
    const existing = byKey.get(key);
    const patched = {
      ...(existing ?? {}),
      name: text(existing?.name) || source.functionName,
      apiName: text(existing?.apiName) || source.apiName || source.functionName,
      sourceCodeReturned: true,
      sourceCode: source.sourceCode,
      sourceCodeLength: source.sourceCode.length,
      sourceCodeSource: "user_pasted",
    };

    if (existing) {
      const index = result.indexOf(existing);
      result[index] = patched;
    } else {
      result.push(patched);
    }
  }

  return result;
}

function addDetectedFunction(
  map: Map<string, DetectedZohoFunction>,
  input: { name: string; apiName: string; sourceCodeReturned: boolean }
) {
  const name = input.name.trim();
  if (!name) return;

  const functionKey = normalizeFunctionKey(input.apiName || name);
  const current = map.get(functionKey);

  map.set(functionKey, {
    functionKey,
    functionName: current?.functionName || name,
    apiName: current?.apiName || input.apiName || null,
    sourceCodeReturned: Boolean(current?.sourceCodeReturned || input.sourceCodeReturned),
    savedSourceCode: current?.savedSourceCode ?? null,
    savedSourceUpdatedAt: current?.savedSourceUpdatedAt ?? null,
  });
}

function text(value: unknown) {
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  return "";
}

function isObject(value: unknown): value is JsonObject {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}
