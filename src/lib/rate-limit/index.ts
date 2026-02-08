/**
 * In-memory rate limiter for Hoppin API routes.
 *
 * Tracks request counts per key within a sliding window. Expired entries
 * are cleaned up automatically every 60 seconds.
 */

export interface RateLimiterOptions {
  /** Window duration in milliseconds */
  windowMs: number;
  /** Maximum requests allowed within the window */
  maxRequests: number;
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAt: number;
}

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

export class RateLimiter {
  private readonly windowMs: number;
  private readonly maxRequests: number;
  private readonly store = new Map<string, RateLimitEntry>();
  private cleanupTimer: ReturnType<typeof setInterval> | null = null;

  constructor(options: RateLimiterOptions) {
    this.windowMs = options.windowMs;
    this.maxRequests = options.maxRequests;

    // Auto-cleanup expired entries every 60 seconds
    this.cleanupTimer = setInterval(() => this.cleanup(), 60_000);

    // Allow the timer to not prevent Node from exiting
    if (this.cleanupTimer && typeof this.cleanupTimer === "object" && "unref" in this.cleanupTimer) {
      this.cleanupTimer.unref();
    }
  }

  /**
   * Check whether a request identified by `key` is within the rate limit.
   */
  check(key: string): RateLimitResult {
    const now = Date.now();
    const entry = this.store.get(key);

    // No existing entry or window expired -- start fresh
    if (!entry || now >= entry.resetAt) {
      const resetAt = now + this.windowMs;
      this.store.set(key, { count: 1, resetAt });
      return {
        allowed: true,
        remaining: this.maxRequests - 1,
        resetAt,
      };
    }

    // Window still active
    entry.count += 1;

    if (entry.count > this.maxRequests) {
      return {
        allowed: false,
        remaining: 0,
        resetAt: entry.resetAt,
      };
    }

    return {
      allowed: true,
      remaining: this.maxRequests - entry.count,
      resetAt: entry.resetAt,
    };
  }

  /** Remove all expired entries from the store. */
  private cleanup(): void {
    const now = Date.now();
    for (const [key, entry] of this.store) {
      if (now >= entry.resetAt) {
        this.store.delete(key);
      }
    }
  }

  /** Tear down the cleanup timer (useful for tests). */
  destroy(): void {
    if (this.cleanupTimer) {
      clearInterval(this.cleanupTimer);
      this.cleanupTimer = null;
    }
  }

  /** Expose the configured max for headers. */
  get limit(): number {
    return this.maxRequests;
  }
}

// ---------------------------------------------------------------------------
// Pre-configured instances
// ---------------------------------------------------------------------------

/** General API endpoints -- 100 req / 60 s */
export const apiLimiter = new RateLimiter({
  windowMs: 60_000,
  maxRequests: 100,
});

/** Auth-related endpoints -- 10 req / 60 s */
export const authLimiter = new RateLimiter({
  windowMs: 60_000,
  maxRequests: 10,
});

/** Chat messages -- 5 req / 10 s */
export const chatLimiter = new RateLimiter({
  windowMs: 10_000,
  maxRequests: 5,
});

/** File uploads -- 10 req / 60 s */
export const uploadLimiter = new RateLimiter({
  windowMs: 60_000,
  maxRequests: 10,
});
