import { NextRequest } from "next/server";
import { loginSchema } from "@/server/auth/schemas";
import { errorResponse, validationError } from "@/server/auth/http";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { ZodError } from "zod";

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);

  try {
    const input = loginSchema.parse(body);
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.auth.signInWithPassword(input);

    if (error || !data.user) {
      return errorResponse("INVALID_CREDENTIALS", "Email or password is incorrect.", 401);
    }

    await prisma.user.upsert({
      where: { authId: data.user.id },
      create: { authId: data.user.id, email: data.user.email ?? input.email, displayName: data.user.user_metadata?.displayName },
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

    return Response.json({ ok: true });
  } catch (error) {
    if (error instanceof ZodError) return validationError(error);
    return errorResponse("AUTH_CONFIG_ERROR", "Authentication is unavailable.", 503);
  }
}
