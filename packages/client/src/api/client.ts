let currentUserId: string | null = null;

export function setCurrentUserId(id: string) {
  currentUserId = id;
}

export function getCurrentUserId(): string | null {
  return currentUserId;
}

export async function api<T>(path: string, options?: RequestInit): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options?.headers as Record<string, string>),
  };
  if (currentUserId) {
    headers["X-User-Id"] = currentUserId;
  }

  const res = await fetch(`/api${path}`, { ...options, headers });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `API error: ${res.status}`);
  }
  return res.json();
}
