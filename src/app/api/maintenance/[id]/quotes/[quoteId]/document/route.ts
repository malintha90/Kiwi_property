import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { errorResponse } from "@/server/auth/http";
import { getCurrentUserProfile } from "@/server/auth/current-role";
import { prisma } from "@/lib/prisma";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string; quoteId: string }> },
) {
  const { id, quoteId } = await context.params;
  const profile = await getCurrentUserProfile();
  if (!profile.organisationId) {
    return errorResponse("UNAUTHORISED", "Authentication is required.", 401);
  }

  const allowedRoles = new Set(["OWNER", "ADMIN", "LANDLORD", "PROPERTY_MANAGER"]);
  if (!profile.role || !allowedRoles.has(profile.role)) {
    return errorResponse("FORBIDDEN", "Only landlords can view quotation documents.", 403);
  }

  const quote = await prisma.maintenanceQuote.findFirst({
    where: {
      id: quoteId,
      maintenanceRequestId: id,
      maintenanceRequest: {
        organisationId: profile.organisationId,
      },
    },
  });
  if (!quote?.quoteFileStoragePath) {
    return errorResponse("DOCUMENT_NOT_FOUND", "Quotation document not found.", 404);
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  let storage;
  try {
    storage = supabaseUrl &&
      serviceRoleKey &&
      serviceRoleKey !== "your_supabase_service_role_key"
      ? createClient(supabaseUrl, serviceRoleKey)
      : await createSupabaseServerClient();
  } catch {
    return errorResponse("AUTH_CONFIG_ERROR", "File storage is not configured.", 503);
  }

  const { data, error } = await storage.storage
    .from("property-documents")
    .createSignedUrl(quote.quoteFileStoragePath, 60 * 60);
  if (error || !data?.signedUrl) {
    return errorResponse("DOCUMENT_LINK_FAILED", "Unable to open the quotation document.", 500);
  }

  return NextResponse.redirect(data.signedUrl);
}
