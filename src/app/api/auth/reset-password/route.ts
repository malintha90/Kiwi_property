import { NextRequest } from "next/server";
import { ZodError } from "zod";
import { resetPasswordSchema } from "@/server/auth/schemas";
import { errorResponse, validationError } from "@/server/auth/http";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);

  try {
    const input = resetPasswordSchema.parse(body);
    const supabase = await createSupabaseServerClient();
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      return errorResponse("UNAUTHORISED", "Your reset session is invalid or has expired.", 401);
    }

    const { error } = await supabase.auth.updateUser({ password: input.password });
    if (error) {
      return errorResponse("PASSWORD_UPDATE_FAILED", "We could not update your password.", 400);
    }

    return Response.json({ ok: true, message: "Your password has been updated." });
  } catch (error) {
    if (error instanceof ZodError) return validationError(error);
    return errorResponse("AUTH_CONFIG_ERROR", "Password reset is unavailable.", 503);
  }
}
