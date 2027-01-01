import { attachThemeSyncListener } from "../lib/themeController";
import './globals.css';
import React from 'react';
import { TenantProvider } from '../context/TenantContext';
import AppShell from '../components/AppShell';
import ThemeBootstrap from "@/components/ThemeBootstrap";
import ThemeLauncher from "@/components/ThemeLauncher";

export const metadata = {
  manifest: "/manifest.webmanifest",
  title: 'DevGyan Innovation - Enterprise School Cloud ERP',
  description: 'Next-Gen Multi-Tenant CBSE K-12 Institutional Management Platform',
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#030712",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (typeof window !== "undefined") { attachThemeSyncListener(); }
  return (
    <html lang="en" className="dark">
      <body className="bg-[#030712] text-white min-h-screen antialiased selection:bg-cyan-500 selection:text-black">
        <ThemeBootstrap />
        <ThemeLauncher />
        <TenantProvider>
          <AppShell>{children}</AppShell>
        </TenantProvider>
      </body>
    </html>
  );
}
