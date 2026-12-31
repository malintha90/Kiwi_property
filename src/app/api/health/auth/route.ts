import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET() {
  const supabaseUrlConfigured =
    Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL) &&
    !process.env.NEXT_PUBLIC_SUPABASE_URL?.includes("your-project");
  const supabasePublishableKeyConfigured =
    Boolean(process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) &&
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY !== "your_supabase_publishable_key";
  const databaseUrlConfigured =
    Boolean(process.env.DATABASE_URL) &&
    !process.env.DATABASE_URL?.includes("password@");

  let databaseConnected = false;
  if (databaseUrlConfigured) {
    try {
      await prisma.$queryRaw`SELECT 1`;
      databaseConnected = true;
    } catch {
      databaseConnected = false;
    }
  }

  return NextResponse.json({
    supabaseUrlConfigured,
    supabasePublishableKeyConfigured,
    databaseUrlConfigured,
    databaseConnected,
  });
}
