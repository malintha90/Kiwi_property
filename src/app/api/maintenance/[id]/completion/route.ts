import type { NextRequest } from "next/server";
import { ZodError } from "zod";
import { errorResponse, validationError } from "@/server/auth/http";
import { submitMaintenanceCompletion } from "@/server/maintenance/contractor-workflow";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const body = await request.json().catch(() => null);
  try {
    const completion = await submitMaintenanceCompletion(id, body);
    return Response.json({ data: completion }, { status: 201 });
  } catch (error) {
    if (error instanceof ZodError) return validationError(error);
    if (error instanceof Error && error.message === "FORBIDDEN") {
      return errorResponse("FORBIDDEN", "Only the accepted contractor can submit completion.", 403);
    }
    if (error instanceof Error && error.message === "QUOTE_NOT_ACCEPTED") {
      return errorResponse("QUOTE_NOT_ACCEPTED", "This quotation has not been accepted.", 409);
    }
    if (error instanceof Error && error.message === "NOT_FOUND") {
      return errorResponse("NOT_FOUND", "Maintenance request not found.", 404);
    }
    return errorResponse("COMPLETION_SUBMIT_FAILED", "Unable to submit job completion.", 500);
  }
}
