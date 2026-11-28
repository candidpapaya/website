import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import fs from "fs";
import path from "path";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const contentType = req.headers.get("content-type") || "";

    let name = "";
    let phone = "";
    let email = "";
    let productType = "";
    let preferredCollection = "";
    let size = "";
    let colorPreference = "";
    let message = "";
    let imageUrl: string | null = null;

    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      name = (formData.get("name") as string) || "";
      phone = (formData.get("phone") as string) || "";
      email = (formData.get("email") as string) || "";
      productType = (formData.get("productType") as string) || "Wall Art Work";
      preferredCollection = (formData.get("preferredCollection") as string) || "Geometry";
      size = (formData.get("size") as string) || "";
      colorPreference = (formData.get("colorPreference") as string) || "";
      message = (formData.get("message") as string) || "";

      const file = formData.get("file") as File | null;
      if (file && file.size > 0) {
        const buffer = Buffer.from(await file.arrayBuffer());
        const ext = path.extname(file.name) || ".jpg";
        const filename = `custom-${Date.now()}-${Math.random().toString(36).substring(2, 8)}${ext}`;
        const uploadDir = path.join(process.cwd(), "public", "uploads");

        if (!fs.existsSync(uploadDir)) {
          fs.mkdirSync(uploadDir, { recursive: true });
        }

        fs.writeFileSync(path.join(uploadDir, filename), buffer);
        imageUrl = `/uploads/${filename}`;
      }
    } else {
      const body = await req.json();
      name = body.name || "";
      phone = body.phone || "";
      email = body.email || "";
      productType = body.productType || "Wall Art Work";
      preferredCollection = body.preferredCollection || "Geometry";
      size = body.size || "";
      colorPreference = body.colorPreference || "";
      message = body.message || "";
      imageUrl = body.imageUrl || null;
    }

    if (!name || !phone || !email) {
      return NextResponse.json(
        { error: "Name, phone, and email are required" },
        { status: 400 }
      );
    }

    const customRequest = await prisma.customOrderRequest.create({
      data: {
        name,
        phone,
        email,
        productType,
        preferredCollection,
        size: size || null,
        colorPreference: colorPreference || null,
        message: message || null,
        imageUrl,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Custom order inquiry received!",
      customRequest,
    });
  } catch (error) {
    console.error("POST /api/customize error:", error);
    return NextResponse.json({ error: "Failed to submit custom inquiry" }, { status: 500 });
  }
}
