import type { NextRequest } from "next/server";
import { approveMaintenanceCompletion } from "@/server/maintenance/contractor-workflow";
import { errorResponse } from "@/server/auth/http";

export async function POST(
  _request: NextRequest,
  context: { params: Promise<{ id: string; completionId: string }> },
) {
  const { id, completionId } = await context.params;
  try {
    const invoice = await approveMaintenanceCompletion(id, completionId);
    return Response.json({ data: invoice });
  } catch (error) {
    if (error instanceof Error && error.message === "FORBIDDEN") {
      return errorResponse("FORBIDDEN", "Only the landlord organisation can approve completion.", 403);
    }
    if (error instanceof Error && error.message === "NOT_FOUND") {
      return errorResponse("NOT_FOUND", "Maintenance request not found.", 404);
    }
    if (error instanceof Error && error.message === "COMPLETION_NOT_FOUND") {
      return errorResponse("COMPLETION_NOT_FOUND", "Completion is no longer available.", 409);
    }
    return errorResponse("COMPLETION_APPROVE_FAILED", "Unable to approve job completion.", 500);
  }
}
