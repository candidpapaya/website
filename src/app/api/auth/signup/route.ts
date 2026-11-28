import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { sendWelcomeEmail } from "@/lib/email";

export const dynamic = "force-dynamic";

// Zod validation rules: name required, valid email, password at least 8 characters
const signupSchema = z.object({
  name: z.string().trim().min(1, "Name is required"),
  email: z.string().trim().email("Please enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters long"),
});

export async function POST(req: NextRequest) {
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
          fieldErrors: { email: "An account with this email already exists" }
        },
        { status: 400 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        name: name.trim(),
        email: normalizedEmail,
        passwordHash,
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

    // Make welcome email non-blocking in its own try/catch
    try {
      sendWelcomeEmail({ name: user.name, email: user.email }).catch((err) => {
        console.warn("Background welcome email error:", err);
      });
    } catch (emailError) {
      console.warn("Non-blocking welcome email catch:", emailError);
    }

    return NextResponse.json({
      success: true,
      message: "Account created successfully",
      user,
    });
  } catch (error: any) {
    console.error("SIGNUP_ERROR", error);
    const specificMessage = error?.message || (typeof error === "string" ? error : "Failed to create account");
    return NextResponse.json(
      { error: specificMessage },
      { status: 500 }
    );
  }
}
