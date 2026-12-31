import type { NextRequest } from "next/server";
import { ZodError } from "zod";
import { errorResponse, validationError } from "@/server/auth/http";
import { createMaintenanceQuote } from "@/server/maintenance/contractor-workflow";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const body = await request.json().catch(() => null);
  try {
    const quote = await createMaintenanceQuote(id, body);
    return Response.json({ data: quote }, { status: 201 });
  } catch (error) {
    if (error instanceof ZodError) return validationError(error);
    if (error instanceof Error && error.message === "FORBIDDEN") {
      return errorResponse("FORBIDDEN", "You cannot quote this maintenance request.", 403);
    }
    if (error instanceof Error && error.message === "CATEGORY_MISMATCH") {
      return errorResponse("CATEGORY_MISMATCH", "This job is outside your registered categories.", 403);
    }
    if (error instanceof Error && error.message === "REQUEST_CLOSED") {
      return errorResponse("REQUEST_CLOSED", "This maintenance request is no longer open.", 409);
    }
    if (error instanceof Error && error.message === "NOT_FOUND") {
      return errorResponse("NOT_FOUND", "Maintenance request not found.", 404);
    }
    return errorResponse("QUOTE_CREATE_FAILED", "Unable to submit the quotation.", 500);
  }
}
