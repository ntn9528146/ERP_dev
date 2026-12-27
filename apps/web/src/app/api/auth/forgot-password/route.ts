import { NextResponse } from "next/server";
import crypto from "crypto";

export async function POST(req: Request) {
  try {
    const { email } = await req.json();
    const cleanEmail = String(email || "").trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes("@")) {
      return NextResponse.json({ success: false, error: "Valid email is required." }, { status: 400 });
    }

    const otp = String(crypto.randomInt(100000, 999999));
    const apiKey = process.env.RESEND_API_KEY;
    const fromEmail = process.env.OTP_FROM_EMAIL || "noreply@devgyan.in";

    if (!apiKey) {
      return NextResponse.json(
        {
          success: false,
          error: "RESEND_API_KEY is not configured on the server. Add RESEND_API_KEY and OTP_FROM_EMAIL in .env / Vercel.",
        },
        { status: 503 }
      );
    }

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [cleanEmail],
        subject: "DevGyan ERP - Password Reset OTP",
        html: `<p>Your 6-digit OTP is <strong>${otp}</strong>. Valid for 10 minutes.</p>`,
      }),
    });

    if (!res.ok) {
      const text = await res.text();
      return NextResponse.json({ success: false, error: `Email delivery failed: ${text}` }, { status: 502 });
    }

    return NextResponse.json({
      success: true,
      message: "OTP sent to your registered email.",
      otpDigest: crypto.createHash("sha256").update(otp).digest("hex").slice(0, 12),
    });
  } catch (e: any) {
    return NextResponse.json({ success: false, error: e?.message || "OTP error" }, { status: 500 });
  }
}
