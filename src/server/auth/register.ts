import type { NextRequest } from "next/server";
import { ZodError } from "zod";
import { prisma } from "@/lib/prisma";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { errorResponse, validationError } from "@/server/auth/http";
import { registerSchema } from "@/server/auth/schemas";

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export async function register(request: NextRequest) {
  const body = await request.json().catch(() => null);

  try {
    const input = registerSchema.parse(body);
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
        "Supabase authentication is not configured. Add the project URL and publishable key.",
        503,
      );
    }

    const supabase = await createSupabaseServerClient();
    const appUrl =
      process.env.NEXT_PUBLIC_APP_URL ||
      (process.env.VERCEL_PROJECT_PRODUCTION_URL
        ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
        : "http://localhost:3000");
    const { data, error } = await supabase.auth.signUp({
      email: input.email,
      password: input.password,
      options: {
        emailRedirectTo: `${appUrl}/auth/callback?next=/dashboard`,
        data: {
          displayName: input.displayName,
          accountType: input.accountType,
          categories: input.categories,
        },
      },
    });

    if (error) {
      const message = error.message.toLowerCase().includes("already registered")
        ? "An account with this email already exists. Sign in instead."
        : process.env.NODE_ENV === "development"
          ? error.message
          : "We could not create this account.";

      return errorResponse("REGISTRATION_FAILED", message, 400);
    }

    if (data.user) {
      const slugBase =
        slugify(input.organisationName) ||
        `organisation-${crypto.randomUUID().slice(0, 8)}`;
      const slug = `${slugBase}-${crypto.randomUUID().slice(0, 6)}`;

      await prisma.$transaction(
        async (tx) => {
          const user = await tx.user.upsert({
            where: { authId: data.user!.id },
            create: {
              authId: data.user!.id,
              email: input.email,
              displayName: input.displayName,
            },
            update: {
              email: input.email,
              displayName: input.displayName,
            },
          });

          const organisation = await tx.organisation.create({
            data: { name: input.organisationName, slug },
          });

          await tx.organisationMember.create({
            data: {
              organisationId: organisation.id,
              userId: user.id,
              role: input.accountType,
              categories: input.accountType === "CONTRACTOR" ? input.categories : [],
            },
          });

          await tx.auditLog.create({
            data: {
              organisationId: organisation.id,
              actorId: user.id,
              action: "organisation.create",
              outcome: "SUCCESS",
            },
          });
        },
        { maxWait: 30000, timeout: 60000 },
      );
    }

    await supabase.auth.signOut();

    return Response.json(
      {
        ok: true,
        message: "Account created. Check your email to verify your address.",
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    if (error instanceof ZodError) return validationError(error);
    console.error("Registration failed:", error);
    if (process.env.NODE_ENV === "development" && error instanceof Error) {
      return errorResponse("AUTH_CONFIG_ERROR", error.message, 503);
    }
    return errorResponse("AUTH_CONFIG_ERROR", "Registration is unavailable.", 503);
  }
}
