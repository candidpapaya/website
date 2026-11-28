import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { getTransporter, sendOtpEmail } from "@/lib/email";

export const dynamic = "force-dynamic";

// Zod validation rules: name required, valid email, password at least 8 characters
const signupSchema = z.object({
  name: z.string().trim().min(1, "Name is required"),
  email: z.string().trim().email("Please enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters long"),
});

export async function POST(req: NextRequest) {
  console.log("SIGNUP_START");
  try {
    let body: any;
    try {
      body = await req.json();
    } catch (parseError) {
      console.error("SIGNUP_ERROR", parseError);
      return NextResponse.json(
        { error: "Invalid JSON request body" },
        { status: 400 }
      );
    }

    const result = signupSchema.safeParse(body);

    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.issues.forEach((issue) => {
        const fieldName = issue.path[0];
        if (fieldName && typeof fieldName === "string" && !fieldErrors[fieldName]) {
          fieldErrors[fieldName] = issue.message;
        }
      });
      const firstMessage = result.error.issues?.[0]?.message || "Invalid input";
      return NextResponse.json(
        { error: firstMessage, fieldErrors },
        { status: 400 }
      );
    }

    const { name, email, password } = result.data;
    const normalizedEmail = email.toLowerCase().trim();

    const existingUser = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (existingUser) {
      return NextResponse.json(
        {
          error: "An account with this email already exists",
          fieldErrors: { email: "An account with this email already exists" },
        },
        { status: 400 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    await prisma.otpVerification.upsert({
      where: { email: normalizedEmail },
      update: {
        name: name.trim(),
        passwordHash,
        otp,
        expiresAt,
      },
      create: {
        email: normalizedEmail,
        name: name.trim(),
        passwordHash,
        otp,
        expiresAt,
      },
    });
    console.log("OTP_CREATED");

    const hasHost = Boolean(process.env.SMTP_HOST);
    const hasPort = Boolean(process.env.SMTP_PORT);
    const hasUser = Boolean(process.env.SMTP_USER);
    console.log("SMTP_ENV_PRESENCE", {
      SMTP_HOST: hasHost,
      SMTP_PORT: hasPort,
      SMTP_USER: hasUser,
    });

    if (!hasHost || !hasPort || !hasUser || !process.env.SMTP_PASS) {
      console.log("SMTP_NOT_CONFIGURED");
      return NextResponse.json(
        { error: "Email service is not configured. Please contact support." },
        { status: 500 }
      );
    }

    const transporter = getTransporter();
    try {
      await transporter.verify();
      console.log("SMTP_VERIFY_OK");
    } catch (verifyError: any) {
      console.log("SMTP_VERIFY_FAILED");
      console.error("EMAIL_ERROR", verifyError);
      return NextResponse.json(
        { error: verifyError?.message || "Email server verification failed" },
        { status: 500 }
      );
    }

    try {
      console.log(`SENDING_EMAIL to ${normalizedEmail}`);
      const info = await sendOtpEmail(normalizedEmail, name.trim(), otp);
      console.log(`EMAIL_SENT ${info.messageId}`);
    } catch (emailError: any) {
      console.error("EMAIL_ERROR", emailError);
      return NextResponse.json(
        { error: emailError?.message || "Failed to send OTP email" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      requiresOtp: true,
      email: normalizedEmail,
      message: "Verification OTP sent to your email",
    });
  } catch (error: any) {
    console.error("SIGNUP_ERROR", error);
    const specificMessage =
      error?.message || (typeof error === "string" ? error : "Failed to create account");
    return NextResponse.json({ error: specificMessage }, { status: 500 });
  }
}
