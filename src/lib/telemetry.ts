// Production error telemetry.
//
// To enable Sentry: set VITE_SENTRY_DSN in your environment and install
// @sentry/react. The captureError function below is the single integration
// point — replace its body with Sentry.captureException(error, { extra }).
//
// Without a DSN the module is a no-op in production and logs to console in dev.

const DSN = import.meta.env.VITE_SENTRY_DSN as string | undefined;
const IS_DEV = import.meta.env.DEV;

export type ErrorContext = {
  boundary?: string;
  userId?: string;
  formId?: string;
  extra?: Record<string, unknown>;
};

export function captureError(error: unknown, context: ErrorContext = {}): void {
  if (IS_DEV) {
    console.error("[telemetry]", error, context);
    return;
  }

  if (!DSN) return;

  // Sentry integration point — swap this block when VITE_SENTRY_DSN is set:
  //
  // import * as Sentry from "@sentry/react";
  // Sentry.captureException(error, { extra: context });
  //
  // Until then, send a minimal beacon so errors aren't silently dropped.
  try {
    const body = JSON.stringify({
      message: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
      context,
      url: window.location.href,
      ts: new Date().toISOString(),
    });
    // navigator.sendBeacon is fire-and-forget, non-blocking
    if (typeof navigator !== "undefined" && navigator.sendBeacon && DSN) {
      navigator.sendBeacon(DSN, body);
    }
  } catch {
    // never throw from the error reporter
  }
}

export function captureDbError(error: { message: string }, context: ErrorContext = {}): void {
  captureError(new Error(`DB: ${error.message}`), context);
}

// Wire up global unhandled errors once at module load.
if (typeof window !== "undefined") {
  window.addEventListener("error", (e) => captureError(e.error ?? e, { boundary: "global" }));
  window.addEventListener("unhandledrejection", (e) =>
    captureError(e.reason, { boundary: "promise" }),
  );
}
