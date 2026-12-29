import { NextResponse } from "next/server";
import { ZodError, ZodIssue } from "zod";

export function errorResponse(code: string, message: string, status = 400, fieldErrors?: Record<string, string>) {
  return NextResponse.json(
    { code, message, fieldErrors: fieldErrors ?? {}, requestId: crypto.randomUUID() },
    { status },
  );
}

export function validationError(error: ZodError) {
  const fieldErrors = error.issues.reduce<Record<string, string>>((result, issue: ZodIssue) => {
    const field = issue.path.join(".") || "form";
    result[field] ??= issue.message;
    return result;
  }, {});

  return errorResponse("VALIDATION_ERROR", "Please correct the highlighted fields.", 422, fieldErrors);
}
