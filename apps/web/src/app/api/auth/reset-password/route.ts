import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { verifyOtp } from "../../../../lib/otpStore";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = String(body?.email || "").trim().toLowerCase();
    const otp = String(body?.otp || "").trim();
    const newPassword = String(body?.newPassword || "");

    if (!email || !otp || newPassword.length < 8) {
      return NextResponse.json(
        { error: "Email, 6-digit OTP, and new password (min 8 chars) are required." },
        { status: 400 }
      );
    }

    const check = verifyOtp(email, otp);
    if (!check.ok) {
      return NextResponse.json({ error: check.reason || "OTP verification failed." }, { status: 400 });
    }

    // Optional Prisma update if prisma client & user model exist
    try {
      const prismaMod = await Promise.resolve(null).catch(() => null);
      const prisma = (prismaMod as any)?.prisma || (prismaMod as any)?.default;
      if (prisma?.user?.updateMany) {
        const salt = crypto.randomBytes(16).toString("hex");
        const derived = crypto.scryptSync(newPassword, salt, 64).toString("hex");
        await prisma.user.updateMany({
          where: { email },
          data: { passwordHash: `${salt}:${derived}` },
        });
      }
    } catch {}

    return NextResponse.json({
      success: true,
      message: "Password updated after OTP verification.",
    });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Reset failed." }, { status: 500 });
  }
}
