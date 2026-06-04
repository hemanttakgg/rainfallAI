import {
  createRouteMatcher,
  clerkMiddleware,
} from "@clerk/nextjs/server";

const isProtectedRoute = createRouteMatcher([
  "/dashboard(.*)",
  "/payment-success(.*)",
  "/api/chat(.*)",
  "/api/create-order(.*)",
  "/api/docs(.*)",
  "/api/intent(.*)",
  "/api/me(.*)",
  "/api/promo-status(.*)",
  "/api/redeem-promo(.*)",
  "/api/templates(.*)",
  "/api/verify-payment(.*)",
]);

export default clerkMiddleware(async (auth, req) => {
  if (isProtectedRoute(req)) {
    await auth.protect();
  }
});

export const config = {
  matcher: [
    "/((?!.*\\..*|_next).*)",
    "/",
    "/(api|trpc)(.*)",
  ],
};
