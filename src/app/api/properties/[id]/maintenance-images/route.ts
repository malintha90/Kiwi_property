import type { NextRequest } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { errorResponse } from "@/server/auth/http";
import { getCurrentUserProfile } from "@/server/auth/current-role";
import { getProperty } from "@/server/properties/property-service";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const allowedTypes = new Set(["image/jpeg", "image/png", "image/webp"]);

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const profile = await getCurrentUserProfile();
  if (!profile.organisationId) {
    return errorResponse("UNAUTHORISED", "Authentication is required.", 401);
  }

  try {
    await getProperty(id);
  } catch {
    return errorResponse("NOT_FOUND", "Property not found.", 404);
  }

  const form = await request.formData();
  const files = form.getAll("files").filter((value): value is File => value instanceof File);
  if (files.length === 0) {
    return errorResponse("VALIDATION_ERROR", "Select at least one image.", 422);
  }
  if (files.length > 10) {
    return errorResponse("VALIDATION_ERROR", "Select up to 10 maintenance images.", 422);
  }
  for (const file of files) {
    if (!allowedTypes.has(file.type)) {
      return errorResponse("VALIDATION_ERROR", "Only JPEG, PNG, and WebP images are supported.", 422);
    }
    if (file.size > 10 * 1024 * 1024) {
      return errorResponse("VALIDATION_ERROR", "Each image must be 10 MB or smaller.", 422);
    }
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

  const storagePaths: string[] = [];
  for (const file of files) {
    const extension = file.name.includes(".")
      ? file.name.slice(file.name.lastIndexOf(".")).toLowerCase()
      : "";
    const storagePath = `${profile.organisationId}/${id}/maintenance/${crypto.randomUUID()}${extension}`;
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
          : "Unable to upload maintenance images.",
        500,
      );
    }
    storagePaths.push(storagePath);
  }

  return Response.json({
    data: {
      storagePaths,
    },
  }, { status: 201 });
}
