import type { NextRequest } from "next/server";
import { ZodError } from "zod";
import { errorResponse, validationError } from "@/server/auth/http";
import {
  createContractor,
  createDocument,
  createMaintenance,
  createRentCharge,
  createTenant,
  createTenancy,
  removeTenant,
} from "@/server/properties/property-detail-service";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string; tab: string }> },
) {
  const { id, tab } = await context.params;
  const body = await request.json().catch(() => null);

  try {
    if (tab === "tenant") {
      const data = await createTenant(id, body);
      return Response.json({ data }, { status: 201 });
    }
    if (tab === "tenancy") {
      const data = await createTenancy(id, body);
      return Response.json({ data }, { status: 201 });
    }
    if (tab === "rent") {
      const data = await createRentCharge(id, body);
      return Response.json({ data }, { status: 201 });
    }
    if (tab === "maintenance") {
      const data = await createMaintenance(id, body);
      return Response.json({ data }, { status: 201 });
    }
    if (tab === "contractor") {
      const data = await createContractor(id, body);
      return Response.json({ data }, { status: 201 });
    }
    if (tab === "document") {
      const data = await createDocument(id, body);
      return Response.json({ data }, { status: 201 });
    }
    return errorResponse("UNKNOWN_TAB_ACTION", "This property tab action is not supported.", 404);
  } catch (error) {
    if (error instanceof ZodError) return validationError(error);
    if (error instanceof Error && error.message === "NOT_FOUND") {
      return errorResponse("NOT_FOUND", "Property not found.", 404);
    }
    if (error instanceof Error && error.message === "TENANCY_NOT_FOUND") {
      return errorResponse("TENANCY_NOT_FOUND", "Tenancy not found for this property.", 404);
    }
    if (error instanceof Error && error.message === "TENANT_NOT_FOUND") {
      return errorResponse("TENANT_NOT_FOUND", "Tenant not found in this organisation.", 404);
    }
    if (error instanceof Error && error.message === "UNIT_NOT_FOUND") {
      return errorResponse("UNIT_NOT_FOUND", "Unit not found for this property.", 404);
    }
    return errorResponse("PROPERTY_TAB_ACTION_FAILED", "Unable to save this property record.", 500);
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string; tab: string }> },
) {
  const { id, tab } = await context.params;
  if (tab !== "tenant") {
    return errorResponse("UNKNOWN_TAB_ACTION", "This property tab action is not supported.", 404);
  }

  const tenantId = request.nextUrl.searchParams.get("tenantId");
  if (!tenantId) {
    return errorResponse("VALIDATION_ERROR", "Tenant ID is required.", 422);
  }

  try {
    await removeTenant(id, tenantId);
    return Response.json({ ok: true });
  } catch (error) {
    if (error instanceof Error && error.message === "TENANT_ASSIGNED") {
      return errorResponse("TENANT_ASSIGNED", "This tenant cannot be removed after a tenancy is created.", 409);
    }
    if (error instanceof Error && error.message === "TENANT_NOT_FOUND") {
      return errorResponse("TENANT_NOT_FOUND", "Tenant not found.", 404);
    }
    return errorResponse("TENANT_REMOVE_FAILED", "Unable to remove tenant.", 500);
  }
}
