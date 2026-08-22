export class ClientError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

export async function api<T>(
  path: string,
  options?: RequestInit,
): Promise<T> {
  const res = await fetch(path, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });

  let body: ApiResponse<T> | null = null;
  try {
    body = (await res.json()) as ApiResponse<T>;
  } catch {
    body = null;
  }

  if (!res.ok || !body?.success) {
    throw new ClientError(body?.error ?? "Error de conexión", res.status);
  }

  return body.data as T;
}

export const apiGet = <T,>(path: string) => api<T>(path, { method: "GET" });
export const apiPost = <T,>(path: string, data?: unknown) =>
  api<T>(path, {
    method: "POST",
    body: data !== undefined ? JSON.stringify(data) : undefined,
  });
export const apiPatch = <T,>(path: string, data?: unknown) =>
  api<T>(path, {
    method: "PATCH",
    body: data !== undefined ? JSON.stringify(data) : undefined,
  });
export const apiDelete = <T,>(path: string) =>
  api<T>(path, { method: "DELETE" });
