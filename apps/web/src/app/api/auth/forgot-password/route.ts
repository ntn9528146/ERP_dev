import { NextRequest, NextResponse } from "next/server";
import { createOtp } from "../../../../lib/otpStore";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = String(body?.email || "").trim().toLowerCase();
    if (!email || !email.includes("@")) {
      return NextResponse.json({ error: "Valid email address required." }, { status: 400 });
    }

    const resendKey = process.env.RESEND_API_KEY;
    const fromEmail = process.env.MAIL_FROM || "onboarding@resend.dev";
    if (!resendKey) {
      return NextResponse.json(
        { error: "Email service is not configured (RESEND_API_KEY missing). OTP cannot be sent." },
        { status: 503 }
      );
    }

    const otp = createOtp(email);
    const mailRes = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [email],
        subject: "DevGyan ERP — Password Reset OTP",
        html: `<p>Your OTP to reset your DevGyan ERP password is <b>${otp}</b>. Valid for 10 minutes.</p>`,
      }),
    });

    if (!mailRes.ok) {
      const errTxt = await mailRes.text();
      return NextResponse.json(
        { error: `Email delivery failed: ${errTxt.slice(0, 160)}` },
        { status: 502 }
      );
    }

    return NextResponse.json({ success: true, message: "OTP sent to your registered email." });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Failed to send OTP." }, { status: 500 });
  }
}
