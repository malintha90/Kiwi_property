import type { NextRequest } from "next/server";
import { ZodError } from "zod";
import { prisma } from "@/lib/prisma";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { errorResponse, validationError } from "@/server/auth/http";
import { loginSchema } from "@/server/auth/schemas";

export async function login(request: NextRequest) {
  const body = await request.json().catch(() => null);

  try {
    const input = loginSchema.parse(body);
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    if (
      !supabaseUrl ||
      !publishableKey ||
      supabaseUrl.includes("your-project") ||
      publishableKey === "your_supabase_publishable_key"
    ) {
      return errorResponse(
        "AUTH_CONFIG_ERROR",
        "Authentication configuration is missing.",
        503,
      );
    }
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.auth.signInWithPassword(input);

    if (error || !data.user) {
      return errorResponse("INVALID_CREDENTIALS", "Email or password is incorrect.", 401);
    }

    try {
      await prisma.user.upsert({
        where: { authId: data.user.id },
        create: {
          authId: data.user.id,
          email: data.user.email ?? input.email,
          displayName: data.user.user_metadata?.displayName,
        },
        update: { email: data.user.email ?? input.email },
      });

      await prisma.auditLog.create({
        data: {
          action: "auth.login",
          outcome: "SUCCESS",
          ipAddress: request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null,
          userAgent: request.headers.get("user-agent"),
        },
      });
    } catch (error) {
      console.error("Login database synchronisation failed:", error);
      return errorResponse(
        "DATABASE_UNAVAILABLE",
        "Authentication succeeded, but the database is unavailable.",
        503,
      );
    }

    return Response.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if (error instanceof ZodError) return validationError(error);
    return errorResponse("AUTH_CONFIG_ERROR", "Authentication is unavailable.", 503);
  }
}
