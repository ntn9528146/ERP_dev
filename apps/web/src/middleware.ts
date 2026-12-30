import { NextRequest, NextResponse } from "next/server";

const COCKPIT_ROLES = new Set([
  "ARCHITECT",
  "SYSTEM_ARCHITECT",
  "CHIEF_DEVELOPER",
  "DEVELOPER",
  "SUPER_ADMIN",
  "ROOT",
]);

export function middleware(req: NextRequest) {
  const url = req.nextUrl.clone();
  const { pathname } = url;
  const role = (req.cookies.get("devgyan_role")?.value || "").trim().toUpperCase();
  const billingStatus = (req.cookies.get("devgyan_billing_status")?.value || "")
    .trim()
    .toUpperCase();

  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/favicon") ||
    pathname.startsWith("/login") ||
    pathname.startsWith("/api/billing") || pathname.startsWith("/api/students") || pathname.startsWith("/api/tenant")
  ) {
    return NextResponse.next();
  }

  if (role === "ARCHITECT" || role === "ROOT") {
    return NextResponse.next();
  }

  // Only redirect away from /admin/cockpit if a non-privileged role cookie is explicitly present.
  // When the cookie is absent (client-only session), let /admin/cockpit/page.tsx handle auth.
  if (pathname.startsWith("/admin/cockpit") && role && !COCKPIT_ROLES.has(role)) {
    url.pathname = "/staff-management";
    return NextResponse.redirect(url);
  }

  if (
    billingStatus === "SUSPENDED" &&
    !COCKPIT_ROLES.has(role) &&
    !pathname.startsWith("/billing-locked")
  ) {
    url.pathname = "/billing-locked";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
