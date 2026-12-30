import { NextResponse } from "next/server";

export function GET() {
  return NextResponse.json({
    name: "DevGyan ERP — Jai Arihant International School",
    short_name: "DevGyan ERP",
    description: "School ERP, Student Registry, Fee Management & AI Camera Intake",
    start_url: "/student-management",
    display: "standalone",
    background_color: "#030712",
    theme_color: "#030712",
    icons: [
      { src: "/favicon.ico", sizes: "48x48", type: "image/x-icon" }
    ],
  });
}
