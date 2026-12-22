import { NextRequest, NextResponse } from "next/server";
import { daysUntil, TenantBillingRecord } from "@/lib/tenantBilling";

export async function POST(req: NextRequest) {
  const { tenants = [], force = false } = (await req.json()) as {
    tenants: TenantBillingRecord[];
    force?: boolean;
  };

  const results = [];
  for (const t of tenants) {
    const balance = Math.max(0, t.annualFee - t.paidAmount);
    const d = daysUntil(t.dueDate);
    if (!force && (balance <= 0 || d > 7)) continue;

    const message = `[DevGyan ERP Billing Alert] ${t.tenantName} (${t.planId}): Due ₹${balance.toLocaleString("en-IN")} on ${t.dueDate} (${d} days left). Pay via UPI ${t.upiId} to prevent service suspension.`;

    // Optional real Email provider hook (Resend)
    let emailStatus = "QUEUED_SIMULATED";
    if (process.env.RESEND_API_KEY && t.billingEmail) {
      const r = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: process.env.BILLING_FROM_EMAIL || "billing@devgyan.in",
          to: [t.billingEmail],
          subject: `Payment Reminder: ${t.tenantName} ERP Renewal Due in ${d} Days`,
          text: message,
        }),
      });
      emailStatus = r.ok ? "SENT_RESEND" : "FAILED_RESEND";
    }

    // Optional real WhatsApp Cloud API hook
    let waStatus = "QUEUED_SIMULATED";
    if (process.env.WHATSAPP_TOKEN && process.env.WHATSAPP_PHONE_ID && t.billingWhatsApp) {
      const w = await fetch(`https://graph.facebook.com/v20.0/${process.env.WHATSAPP_PHONE_ID}/messages`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.WHATSAPP_TOKEN}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          to: t.billingWhatsApp.replace(/[^0-9]/g, ""),
          type: "text",
          text: { body: message },
        }),
      });
      waStatus = w.ok ? "SENT_WHATSAPP" : "FAILED_WHATSAPP";
    }

    results.push({
      tenantCode: t.tenantCode,
      email: t.billingEmail,
      whatsapp: t.billingWhatsApp,
      emailStatus,
      waStatus,
      sentAt: new Date().toISOString(),
    });
  }

  return NextResponse.json({ dispatched: results.length, results });
}
