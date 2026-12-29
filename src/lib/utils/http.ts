export type ApiErrorPayload = {
  code?: string;
  message?: string;
  fieldErrors?: Record<string, string>;
};

export async function parseApiResponse<T>(response: Response | null): Promise<T | null> {
  if (!response) return null;

  const text = await response.text().catch(() => "");
  if (!text) return null;

  try {
    return JSON.parse(text) as T;
  } catch {
    return null;
  }
}

export async function postJson<TRequest, TResponse>(
  url: string,
  body: TRequest,
): Promise<{ response: Response | null; payload: TResponse | null }> {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  }).catch(() => null);

  return {
    response,
    payload: await parseApiResponse<TResponse>(response),
  };
}
