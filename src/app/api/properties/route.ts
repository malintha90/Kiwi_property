import type { NextRequest } from "next/server";
import { ZodError } from "zod";
import { errorResponse, validationError } from "@/server/auth/http";
import { createProperty, listProperties } from "@/server/properties/property-service";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const properties = await listProperties({
      search: searchParams.get("search") ?? undefined,
      status: searchParams.get("status") as "ACTIVE" | "VACANT" | "OCCUPIED" | "UNDER_CONSTRUCTION" | "ARCHIVED" | undefined,
      propertyType: searchParams.get("type") as "HOUSE" | "APARTMENT" | "TOWNHOUSE" | "UNIT" | "COMMERCIAL" | "OTHER" | undefined,
    });
    return Response.json({ data: properties });
  } catch (error) {
    if (error instanceof Error && error.message === "ORGANISATION_REQUIRED") {
      return errorResponse("UNAUTHORISED", "Authentication is required.", 401);
    }
    if (error instanceof Error && error.message === "FORBIDDEN") {
      return errorResponse("FORBIDDEN", "You cannot manage properties.", 403);
    }
    return errorResponse("PROPERTY_LIST_FAILED", "Unable to load properties.", 500);
  }
}

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  try {
    const property = await createProperty(body);
    return Response.json({ data: property }, { status: 201 });
  } catch (error) {
    if (error instanceof ZodError) return validationError(error);
    if (error instanceof Error && error.message === "ORGANISATION_REQUIRED") {
      return errorResponse("UNAUTHORISED", "Authentication is required.", 401);
    }
    if (error instanceof Error && error.message === "FORBIDDEN") {
      return errorResponse("FORBIDDEN", "You cannot create properties.", 403);
    }
    return errorResponse("PROPERTY_CREATE_FAILED", "Unable to create property.", 500);
  }
}
