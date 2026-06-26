import { NextResponse } from "next/server";

import { canAccessFeature, getOrCreateUserByClerkId } from "@/app/components/lib/entitlementService";

export async function requireGitHubAccess(clerkId: string) {
  const allowed = await canAccessFeature(clerkId, "github_integration");

  if (!allowed) {
    return {
      allowed: false as const,
      response: NextResponse.json(
        {
          success: false,
          error: "GitHub repository integration is available on Pro and Pro Yearly plans.",
          code: "PRO_REQUIRED",
        },
        { status: 403 }
      ),
    };
  }

  const user = await getOrCreateUserByClerkId(clerkId);
  return { allowed: true as const, user };
}
