import { NextRequest } from "next/server";
import { ZodError } from "zod";
import { forgotPasswordSchema } from "@/server/auth/schemas";
import { errorResponse, validationError } from "@/server/auth/http";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);

  try {
    const input = forgotPasswordSchema.parse(body);
    const supabase = await createSupabaseServerClient();
    const appUrl =
      process.env.NEXT_PUBLIC_APP_URL ||
      (process.env.VERCEL_PROJECT_PRODUCTION_URL
        ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
        : "http://localhost:3000");
    await supabase.auth.resetPasswordForEmail(input.email, {
      redirectTo: `${appUrl}/auth/callback?next=/reset-password`,
    });

    // Deliberately return the same response whether the email exists.
    return Response.json({
      ok: true,
      message: "If that email is registered, a reset link has been sent.",
    });
  } catch (error) {
    if (error instanceof ZodError) return validationError(error);
    return errorResponse("AUTH_CONFIG_ERROR", "Password reset is unavailable.", 503);
  }
}
