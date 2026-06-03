# Rainfall Project Structure

This app uses the Next.js App Router, so the `app` folder owns routes, pages, route handlers, and route-local code.

## Top-level folders

- `app/`: Next.js routes, API endpoints, app shell, database models, and route-local components.
- `app/api/`: Server route handlers. These are the only files that should call payment providers, AI providers, or write billing/quota records.
- `app/models/`: Mongoose models. Keep MongoDB collection shapes here.
- `app/components/`: Components that are currently tied to the routed app experience, especially the dashboard/chat workflow.
- `workspace/`: Documentation workspace UI. This is outside `app` because it is reusable UI, not a route.
- `editor/`: TipTap editor setup and editor-only controls.
- `hooks/`: Shared client hooks used across more than one UI area.
- `lib/`: Shared frontend-safe helpers.
- `ai/`: Local AI/documentation helpers that do not directly talk to external providers.
- `types/`: Shared TypeScript types.

## Billing and access flow

- `User` stores Clerk identity only.
- `Plan` stores feature permissions and token limits.
- `Subscription` stores the active billing contract.
- `Payment` stores Razorpay order/payment history.
- `TokenUsage` stores the current AI token window and reset time.
- `app/components/lib/entitlementService.ts` is the central place for `canAccessFeature`, plan lookup, and token quota checks.

## Rule of thumb

If the code needs database writes, Clerk auth, Razorpay, or AI provider secrets, keep it server-side in `app/api` or `app/components/lib`.

If the code is only UI, keep it in `workspace`, `editor`, `components`, or `app/components` depending on where it is used.
