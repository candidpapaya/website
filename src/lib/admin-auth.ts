import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { NextResponse } from "next/server";

export async function requireAdmin() {
  const session = await getServerSession(authOptions);
  const user = session?.user as any;
  if (!user || user.role !== "ADMIN") {
    return null;
  }
  return user;
}

export function unauthorizedAdminResponse() {
  return NextResponse.json({ error: "Unauthorized. Admin privileges required." }, { status: 403 });
}
