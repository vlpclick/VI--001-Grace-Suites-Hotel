export function apiSuccess<T>(data: T, message: string, status = 200) {
  return Response.json({ success: true, statusCode: status, message, data }, { status });
}

export function apiFailure(message: string, status: number) {
  return Response.json(
    { success: false, statusCode: status, message, data: null },
    { status },
  );
}

export function apiError(error: unknown, context: string) {
  if (error instanceof Error && 'statusCode' in error) {
    const statusCode = Number(error.statusCode);
    if (Number.isInteger(statusCode) && statusCode >= 400 && statusCode < 600) {
      return apiFailure(error.message, statusCode);
    }
  }

  console.error(`[${context}]`, error);
  return apiFailure('The service is temporarily unavailable. Please try again shortly.', 503);
}
