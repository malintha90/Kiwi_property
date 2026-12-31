import type { NextRequest } from "next/server";
import { acceptMaintenanceQuote } from "@/server/maintenance/contractor-workflow";
import { errorResponse } from "@/server/auth/http";

export async function POST(
  _request: NextRequest,
  context: { params: Promise<{ id: string; quoteId: string }> },
) {
  const { id, quoteId } = await context.params;
  try {
    const quote = await acceptMaintenanceQuote(id, quoteId);
    return Response.json({ data: quote });
  } catch (error) {
    if (error instanceof Error && error.message === "FORBIDDEN") {
      return errorResponse("FORBIDDEN", "Only the landlord organisation can accept quotations.", 403);
    }
    if (error instanceof Error && error.message === "NOT_FOUND") {
      return errorResponse("NOT_FOUND", "Maintenance request not found.", 404);
    }
    if (error instanceof Error && error.message === "QUOTE_NOT_FOUND") {
      return errorResponse("QUOTE_NOT_FOUND", "Quotation is no longer available.", 409);
    }
    return errorResponse("QUOTE_ACCEPT_FAILED", "Unable to accept the quotation.", 500);
  }
}
