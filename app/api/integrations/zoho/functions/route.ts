import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

import { requireZohoCrmAccess } from "@/app/components/lib/zoho/zohoAccess";
import {
  listDetectedZohoFunctions,
  upsertZohoFunctionSource,
} from "@/app/components/lib/zoho/zohoFunctionSourceRepository";

const MAX_SOURCE_CHARS = 500000;

export async function GET() {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const access = await requireZohoCrmAccess(userId);
    if (!access.allowed) return access.response;

    const { snapshot, functions } = await listDetectedZohoFunctions(access.user._id);

    return NextResponse.json({
      success: true,
      organizationId: snapshot?.organizationId ?? null,
      organizationName: snapshot?.organizationName ?? null,
      functions,
    });
  } catch (error) {
    console.error("Zoho function source list error:", error);
    return NextResponse.json(
      { success: false, error: "Could not load Zoho function sources" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const access = await requireZohoCrmAccess(userId);
    if (!access.allowed) return access.response;

    const { snapshot, functions } = await listDetectedZohoFunctions(access.user._id);
    if (!snapshot) {
      return NextResponse.json(
        { success: false, error: "Scan Zoho CRM before saving function source" },
        { status: 400 }
      );
    }

    const body = (await req.json().catch(() => null)) as {
      functionKey?: unknown;
      functionName?: unknown;
      apiName?: unknown;
      sourceCode?: unknown;
    } | null;

    const functionKey = typeof body?.functionKey === "string" ? body.functionKey.trim() : "";
    const detected = functions.find((item) => item.functionKey === functionKey);
    const functionName =
      typeof body?.functionName === "string" && body.functionName.trim()
        ? body.functionName.trim()
        : detected?.functionName || "";
    const apiName =
      typeof body?.apiName === "string" && body.apiName.trim()
        ? body.apiName.trim()
        : detected?.apiName || null;
    const sourceCode = typeof body?.sourceCode === "string" ? body.sourceCode.trim() : "";

    if (!functionName) {
      return NextResponse.json({ success: false, error: "Function name is required" }, { status: 400 });
    }

    if (sourceCode.length < 5) {
      return NextResponse.json({ success: false, error: "Function source code is required" }, { status: 400 });
    }

    if (sourceCode.length > MAX_SOURCE_CHARS) {
      return NextResponse.json({ success: false, error: "Function source code is too large" }, { status: 413 });
    }

    const source = await upsertZohoFunctionSource({
      userId: access.user._id,
      organizationId: snapshot.organizationId,
      functionName,
      apiName,
      sourceCode,
    });

    return NextResponse.json({
      success: true,
      source: {
        id: source._id.toString(),
        functionName: source.functionName,
        apiName: source.apiName,
        updatedAt: source.updatedAt.toISOString(),
      },
    });
  } catch (error) {
    console.error("Zoho function source save error:", error);
    return NextResponse.json(
      { success: false, error: "Could not save Zoho function source" },
      { status: 500 }
    );
  }
}
