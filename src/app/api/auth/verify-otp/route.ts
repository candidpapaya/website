import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { z } from "zod";
import { sendWelcomeEmail } from "@/lib/email";

export const dynamic = "force-dynamic";

const verifyOtpSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address"),
  otp: z.string().trim().length(6, "OTP must be 6 digits"),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const result = verifyOtpSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues?.[0]?.message || "Invalid OTP input" },
        { status: 400 }
      );
    }

    const normalizedEmail = result.data.email.toLowerCase().trim();
    const otp = result.data.otp.trim();

    const record = await prisma.otpVerification.findUnique({
      where: { email: normalizedEmail },
    });

    if (!record) {
      return NextResponse.json(
        { error: "No pending verification found. Please sign up again." },
        { status: 400 }
      );
    }

    if (record.expiresAt < new Date()) {
      return NextResponse.json(
        { error: "OTP has expired. Please sign up again to receive a new code." },
        { status: 400 }
      );
    }

    if (record.otp !== otp) {
      return NextResponse.json(
        { error: "Invalid OTP code. Please check and try again." },
        { status: 400 }
      );
    }

    const existingUser = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (existingUser) {
      await prisma.otpVerification.delete({ where: { id: record.id } }).catch(() => {});
      return NextResponse.json(
        { error: "An account with this email already exists" },
        { status: 400 }
      );
    }

    const user = await prisma.user.create({
      data: {
        name: record.name,
        email: normalizedEmail,
        passwordHash: record.passwordHash,
        role: "CUSTOMER",
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
      },
    });

    await prisma.otpVerification.delete({ where: { id: record.id } }).catch(() => {});

    // Non-blocking welcome email
    try {
      sendWelcomeEmail({ name: user.name, email: user.email }).catch((err) => {
        console.warn("Background welcome email error:", err);
      });
    } catch (emailErr) {
      console.warn("Non-blocking welcome email catch:", emailErr);
    }

    return NextResponse.json({
      success: true,
      message: "Account verified and created successfully",
      user,
    });
  } catch (error: any) {
    console.error("VERIFY_OTP_ERROR", error);
    return NextResponse.json(
      { error: error?.message || "Failed to verify OTP" },
      { status: 500 }
    );
  }
}
