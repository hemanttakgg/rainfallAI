import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

import Template from "@/app/models/Template";
import { getOrCreateUserByClerkId } from "@/app/components/lib/entitlementService";

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { userId } = await auth();

  if (!userId) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  const { id } = await params;

  const user = await getOrCreateUserByClerkId(userId);

  const deletedTemplate = await Template.findOneAndDelete({
    _id: id,
    userId: user._id,
  });

  if (!deletedTemplate) {
    return NextResponse.json(
      { error: "Template not found" },
      { status: 404 }
    );
  }

  return NextResponse.json({
    success: true,
  });
}