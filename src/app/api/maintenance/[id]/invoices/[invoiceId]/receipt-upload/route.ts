import type { NextRequest } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { errorResponse } from "@/server/auth/http";
import { getCurrentUserProfile } from "@/server/auth/current-role";
import { prisma } from "@/lib/prisma";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const allowedTypes = new Set(["application/pdf", "image/jpeg", "image/png"]);

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string; invoiceId: string }> },
) {
  const { id, invoiceId } = await context.params;
  const profile = await getCurrentUserProfile();
  if (!profile.organisationId) {
    return errorResponse("UNAUTHORISED", "Authentication is required.", 401);
  }

  const invoice = await prisma.maintenanceInvoice.findFirst({
    where: {
      id: invoiceId,
      maintenanceRequestId: id,
      landlordOrganisationId: profile.organisationId,
    },
  });
  if (!invoice) {
    return errorResponse("INVOICE_NOT_FOUND", "Invoice not found.", 404);
  }

  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File)) {
    return errorResponse("VALIDATION_ERROR", "Select a receipt file.", 422);
  }
  if (!allowedTypes.has(file.type)) {
    return errorResponse("VALIDATION_ERROR", "Receipt must be PDF, JPEG, or PNG.", 422);
  }
  if (file.size > 10 * 1024 * 1024) {
    return errorResponse("VALIDATION_ERROR", "Receipt files must be 10 MB or smaller.", 422);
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
  const storagePath = `${profile.organisationId}/${id}/receipts/${crypto.randomUUID()}${extension}`;
  const bytes = await file.arrayBuffer();
  const { error: uploadError } = await storage.storage
    .from("property-documents")
    .upload(storagePath, new Uint8Array(bytes), { contentType: file.type, upsert: false });
  if (uploadError) {
    return errorResponse("UPLOAD_FAILED", "Unable to upload the receipt.", 500);
  }
  const { data, error: signedUrlError } = await storage.storage
    .from("property-documents")
    .createSignedUrl(storagePath, 60 * 60);
  if (signedUrlError || !data?.signedUrl) {
    return errorResponse("UPLOAD_FAILED", "Receipt uploaded but the secure link could not be created.", 500);
  }

  return Response.json({ data: { url: data.signedUrl, storagePath } }, { status: 201 });
}
