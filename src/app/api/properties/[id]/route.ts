import type { NextRequest } from "next/server";
import { ZodError } from "zod";
import { errorResponse, validationError } from "@/server/auth/http";
import {
  archiveProperty,
  getProperty,
  updateProperty,
} from "@/server/properties/property-service";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  try {
    const property = await getProperty(id);
    if (!property) return errorResponse("NOT_FOUND", "Property not found.", 404);
    return Response.json({ data: property });
  } catch {
    return errorResponse("PROPERTY_DETAIL_FAILED", "Unable to load property.", 500);
  }
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const body = await request.json().catch(() => null);
  try {
    const property = await updateProperty(id, body);
    if (!property) return errorResponse("NOT_FOUND", "Property not found.", 404);
    return Response.json({ data: property });
  } catch (error) {
    if (error instanceof ZodError) return validationError(error);
    if (error instanceof Error && error.message === "OCCUPIED_STATUS_LOCKED") {
      return errorResponse("OCCUPIED_STATUS_LOCKED", "Occupied property status cannot be changed.", 409);
    }
    return errorResponse("PROPERTY_UPDATE_FAILED", "Unable to update property.", 500);
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  try {
    const property = await archiveProperty(id);
    if (!property) return errorResponse("NOT_FOUND", "Property not found.", 404);
    return Response.json({ data: property });
  } catch (error) {
    if (error instanceof Error && error.message === "OCCUPIED_STATUS_LOCKED") {
      return errorResponse("OCCUPIED_STATUS_LOCKED", "Occupied property cannot be archived.", 409);
    }
    return errorResponse("PROPERTY_ARCHIVE_FAILED", "Unable to archive property.", 500);
  }
}
