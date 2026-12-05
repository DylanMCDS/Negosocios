import { useEffect, useState } from "react";

// The only door to the backend: every route lives under /api.
/** A failed request keeps what the server said, so screens can show the real reason instead of a generic error. */
export class ApiError extends Error {
  status: number;
  detail: string | null;
  constructor(status: number, detail: string | null, statusText = "") {
    // A 422 carries the server's own sentence (the demo charge cap): that text is the message, not "422 Unprocessable".
    super(status === 422 && detail ? detail : `${status} ${statusText}`.trim());
    this.status = status;
    this.detail = detail;
  }
}

export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`/api${path}`, {
    headers: { "Content-Type": "application/json" },
    credentials: "same-origin", // the owner cookie travels with every call
    ...init,
  });
  if (!response.ok) {
    let detail: string | null = null;
    try {
      const body = (await response.json()) as { detail?: unknown };
      if (typeof body.detail === "string") detail = body.detail;
    } catch {
      /* the body is not JSON: only the status is known */
    }
    throw new ApiError(response.status, detail, response.statusText);
  }
  return (await response.json()) as T;
}

/** An order can still be paid: pending and not past `expires_at` (10 minutes after it was created). */
export const isLive = (order: { status: string; expires_at: string | null }): boolean =>
  order.status === "pending" && (order.expires_at === null || new Date(order.expires_at).getTime() > Date.now());

/** Re-renders every `ms` so a screen that hides expired orders drops one the moment it expires, with the screen open. */
export function useTick(ms = 1000): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(timer);
  }, [ms]);
  return now;
}
