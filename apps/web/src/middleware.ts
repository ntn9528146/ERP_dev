import { NextRequest, NextResponse } from "next/server";

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const role = (req.cookies.get("devgyan_role")?.value || "").toUpperCase();
  if (role === "ARCHITECT" || role === "ROOT") return NextResponse.next();
  const billingStatus = (req.cookies.get("devgyan_billing_status")?.value || "").toUpperCase();

  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/favicon") ||
    pathname.startsWith("/login") ||
    pathname.startsWith("/api/billing")
  ) {
    return NextResponse.next();
  }

  // Never show internal vault lock card to Principal/Teacher; send to their workspace
  if (pathname.startsWith("/admin/cockpit") && !["ARCHITECT", "SYSTEM_ARCHITECT", "CHIEF_DEVELOPER", "DEVELOPER", "SUPER_ADMIN"].includes(String(role || "").toUpperCase())) {
    const url = req.nextUrl.clone();
    url.pathname = "/staff-management";
    return NextResponse.redirect(url);
  }

  // Hard-lock suspended schools across all modules (except /billing-locked & Architect)
  if (billingStatus === "SUSPENDED" && !["ARCHITECT", "SYSTEM_ARCHITECT", "CHIEF_DEVELOPER", "DEVELOPER", "SUPER_ADMIN", "ROOT"].includes(role) && !pathname.startsWith("/billing-locked")) {
    const url = req.nextUrl.clone();
    url.pathname = "/billing-locked";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
