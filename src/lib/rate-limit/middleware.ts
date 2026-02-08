import type { RateLimiter } from "@/lib/rate-limit";

export interface RateLimitResponse {
  success: boolean;
  headers: HeadersInit;
}

/**
 * Check the rate limiter for an incoming request and return standard
 * rate-limit response headers.
 *
 * Usage inside a route handler:
 * ```ts
 * const rl = rateLimit(apiLimiter, request);
 * if (!rl.success) {
 *   return NextResponse.json({ error: "Too many requests" }, { status: 429, headers: rl.headers });
 * }
 * ```
 */
export function rateLimit(
  limiter: RateLimiter,
  request: Request
): RateLimitResponse {
  // Derive a stable key from the forwarded IP or fall back to "anonymous"
  const forwarded = request.headers.get("x-forwarded-for");
  const key = forwarded?.split(",")[0]?.trim() || "anonymous";

  const result = limiter.check(key);

  const headers: HeadersInit = {
    "X-RateLimit-Limit": String(limiter.limit),
    "X-RateLimit-Remaining": String(result.remaining),
    "X-RateLimit-Reset": String(result.resetAt),
  };

  return {
    success: result.allowed,
    headers,
  };
}
