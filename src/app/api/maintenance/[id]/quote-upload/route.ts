import type { NextRequest } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { errorResponse } from "@/server/auth/http";
import { getCurrentUserProfile } from "@/server/auth/current-role";
import { prisma } from "@/lib/prisma";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const allowedTypes = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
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

  const membership = await prisma.organisationMember.findFirst({
    where: {
      organisationId: profile.organisationId,
      userId: profile.userId ?? undefined,
      active: true,
    },
  });
  if (!membership || profile.role !== "CONTRACTOR") {
    return errorResponse("FORBIDDEN", "Only contractors can upload quotations.", 403);
  }

  const job = await prisma.maintenanceRequest.findFirst({
    where: {
      id,
      category: { in: membership.categories },
    },
  });
  if (!job) {
    return errorResponse("NOT_FOUND", "Maintenance job not found.", 404);
  }

  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File)) {
    return errorResponse("VALIDATION_ERROR", "Select a quotation file.", 422);
  }
  if (!allowedTypes.has(file.type)) {
    return errorResponse("VALIDATION_ERROR", "Quotation must be PDF, DOC, DOCX, JPEG, or PNG.", 422);
  }
  if (file.size > 10 * 1024 * 1024) {
    return errorResponse("VALIDATION_ERROR", "Quotation files must be 10 MB or smaller.", 422);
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
  const storagePath = `${profile.organisationId}/${job.propertyId}/quotes/${crypto.randomUUID()}${extension}`;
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
        : "Unable to upload the quotation.",
      500,
    );
  }

  return Response.json({
    data: {
      storagePath,
      fileName: file.name,
    },
  }, { status: 201 });
}
