import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

import { requireZohoCrmAccess } from "@/app/components/lib/zoho/zohoAccess";
import { deleteZohoFunctionSourcesForUser } from "@/app/components/lib/zoho/zohoFunctionSourceRepository";
import { deleteZohoCrmSnapshotsForUser } from "@/app/components/lib/zoho/zohoCrmSnapshotRepository";
import { disconnectZohoConnection } from "@/app/components/lib/zoho/zohoConnectionRepository";

export async function DELETE() {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const access = await requireZohoCrmAccess(userId);
    if (!access.allowed) return access.response;

    await deleteZohoCrmSnapshotsForUser(access.user._id);
    await deleteZohoFunctionSourcesForUser(access.user._id);
    await disconnectZohoConnection(access.user._id);

    return NextResponse.json({
      success: true,
    });
  } catch (error) {
    console.error("Zoho disconnect error:", error);
    return NextResponse.json(
      { success: false, error: "Could not disconnect Zoho CRM" },
      { status: 500 }
    );
  }
}
