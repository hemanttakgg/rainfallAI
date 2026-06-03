import { NextRequest, NextResponse } from "next/server";
import { Webhook } from "svix";
import { WebhookEvent } from "@clerk/nextjs/server";
import UserService from "@/app/components/lib/userService";

// ─── Webhook secret ────────────────────────────────────────────────────────

const WEBHOOK_SECRET = process.env.CLERK_WEBHOOK_SECRET;
console.log("Clerk Webhook Secret Loaded:", !!WEBHOOK_SECRET);

// ─── Handler ───────────────────────────────────────────────────────────────

export async function POST(req: NextRequest) {
  if (!WEBHOOK_SECRET) {
    console.error("CLERK_WEBHOOK_SECRET is not set");
    return NextResponse.json(
      { error: "Webhook secret not configured" },
      { status: 500 }
    );
  }

  // ── Verify svix signature ──────────────────────────────────────────────
  const svixId = req.headers.get("svix-id");
  const svixTimestamp = req.headers.get("svix-timestamp");
  const svixSignature = req.headers.get("svix-signature");

  if (!svixId || !svixTimestamp || !svixSignature) {
    return NextResponse.json(
      { error: "Missing svix headers" },
      { status: 400 }
    );
  }

  let payload: WebhookEvent;

  try {
    const body = await req.text();
    const wh = new Webhook(WEBHOOK_SECRET);
    payload = wh.verify(body, {
      "svix-id": svixId,
      "svix-timestamp": svixTimestamp,
      "svix-signature": svixSignature,
    }) as WebhookEvent;
  } catch (err) {
    console.error("Webhook verification failed:", err);
    return NextResponse.json(
      { error: "Invalid webhook signature" },
      { status: 400 }
    );
  }

  // ── Route by event type ───────────────────────────────────────────────

  const { type, data } = payload;
  console.log(`[Clerk Webhook] Received: ${type}`);

  try {
    switch (type) {
      case "user.created":
      case "user.updated": {
        const email =
          data.email_addresses.find(
            (e) => e.id === data.primary_email_address_id
          )?.email_address ??
          data.email_addresses[0]?.email_address ??
          "";

        const name =
          [data.first_name, data.last_name].filter(Boolean).join(" ") ||
          email.split("@")[0];

        await UserService.upsert({
          clerkId: data.id,
          email,
          name,
          imageUrl: data.image_url ?? null,
        });

        console.log(`[Clerk Webhook] Upserted user: ${data.id}`);
        break;
      }

      case "user.deleted": {
        if (data.id) {
          await UserService.markDeleted(data.id);
          console.log(`[Clerk Webhook] Marked user deleted: ${data.id}`);
        }
        break;
      }

      default:
        // Unhandled event — log and ignore
        console.log(`[Clerk Webhook] Unhandled event: ${type}`);
    }

    return NextResponse.json({ received: true }, { status: 200 });
  } catch (err) {
    console.error(`[Clerk Webhook] Handler error for ${type}:`, err);
    return NextResponse.json(
      { error: "Webhook handler failed" },
      { status: 500 }
    );
  }
}
