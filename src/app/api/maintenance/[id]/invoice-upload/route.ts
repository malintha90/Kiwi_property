import type { NextRequest } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { errorResponse } from "@/server/auth/http";
import { getCurrentUserProfile } from "@/server/auth/current-role";
import { prisma } from "@/lib/prisma";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const allowedTypes = new Set([
  "application/pdf",
  "image/jpeg",
  "image/png",
]);

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const profile = await getCurrentUserProfile();
  if (!profile.organisationId) {
    return errorResponse("UNAUTHORISED", "Authentication is required.", 401);
  }

  const acceptedQuote = await prisma.maintenanceQuote.findFirst({
    where: {
      maintenanceRequestId: id,
      contractorOrganisationId: profile.organisationId,
      status: "ACCEPTED",
    },
  });
  if (!acceptedQuote) {
    return errorResponse("QUOTE_NOT_ACCEPTED", "This contractor invoice cannot be uploaded.", 409);
  }

  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File)) {
    return errorResponse("VALIDATION_ERROR", "Select an invoice file.", 422);
  }
  if (!allowedTypes.has(file.type)) {
    return errorResponse("VALIDATION_ERROR", "Invoice must be PDF, JPEG, or PNG.", 422);
  }
  if (file.size > 10 * 1024 * 1024) {
    return errorResponse("VALIDATION_ERROR", "Invoice files must be 10 MB or smaller.", 422);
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

  const extension = file.name.includes(".")
    ? file.name.slice(file.name.lastIndexOf(".")).toLowerCase()
    : "";
  const storagePath = `${profile.organisationId}/${id}/invoices/${crypto.randomUUID()}${extension}`;
  const bytes = await file.arrayBuffer();
  const { error: uploadError } = await storage.storage
    .from("property-documents")
    .upload(storagePath, new Uint8Array(bytes), {
      contentType: file.type,
      upsert: false,
    });
  if (uploadError) {
    return errorResponse(
      "UPLOAD_FAILED",
      process.env.NODE_ENV === "development"
        ? uploadError.message
        : "Unable to upload the contractor invoice.",
      500,
    );
  }

  const { data, error: signedUrlError } = await storage.storage
    .from("property-documents")
    .createSignedUrl(storagePath, 60 * 60);
  if (signedUrlError || !data?.signedUrl) {
    return errorResponse("UPLOAD_FAILED", "Invoice uploaded but the secure link could not be created.", 500);
  }

  return Response.json({
    data: {
      url: data.signedUrl,
      storagePath,
      fileName: file.name,
    },
  }, { status: 201 });
}
