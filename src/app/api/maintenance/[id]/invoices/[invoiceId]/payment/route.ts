import type { NextRequest } from "next/server";
import { ZodError } from "zod";
import { errorResponse, validationError } from "@/server/auth/http";
import { recordMaintenancePayment } from "@/server/maintenance/contractor-workflow";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string; invoiceId: string }> },
) {
  const { id, invoiceId } = await context.params;
  const body = await request.json().catch(() => null);
  try {
    const invoice = await recordMaintenancePayment(id, invoiceId, body);
    return Response.json({ data: invoice });
  } catch (error) {
    if (error instanceof ZodError) return validationError(error);
    if (error instanceof Error && error.message === "FORBIDDEN") {
      return errorResponse("FORBIDDEN", "Only the landlord organisation can record payment.", 403);
    }
    if (error instanceof Error && error.message === "INVOICE_NOT_FOUND") {
      return errorResponse("INVOICE_NOT_FOUND", "Invoice not found.", 404);
    }
    return errorResponse("PAYMENT_RECORD_FAILED", "Unable to record invoice payment.", 500);
  }
}
