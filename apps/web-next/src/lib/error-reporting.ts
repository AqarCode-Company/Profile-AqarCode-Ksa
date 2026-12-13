import { describeError, describeErrorBriefly } from "./error-formatting";

export type ApplicationErrorContext = Record<string, unknown>;

export interface ApplicationErrorEvent {
  readonly at: string;
  readonly description: string;
  readonly message: string;
  readonly context: ApplicationErrorContext;
  readonly error: unknown;
}

export type ErrorSink = (event: ApplicationErrorEvent) => void;

let sink: ErrorSink | undefined;

/**
 * Registers an optional monitoring sink. The application deliberately has no
 * built-in third-party telemetry: host applications can opt in by registering
 * their own sink during bootstrap.
 */
export function registerErrorSink(nextSink: ErrorSink): () => void {
  sink = nextSink;
  return () => {
    if (sink === nextSink) sink = undefined;
  };
}

export function reportApplicationError(
  error: unknown,
  context: ApplicationErrorContext = {},
): void {
  const event: ApplicationErrorEvent = {
    at: new Date().toISOString(),
    description: describeError(error),
    message: describeErrorBriefly(error),
    context: withBrowserContext(context),
    error,
  };

  if (sink) {
    try {
      sink(event);
    } catch (sinkError) {
      // A broken sink must never take down the UI it is observing.
      console.warn("Error sink failed", sinkError);
    }
  }

  if (process.env.NODE_ENV !== "production") {
    console.error(`[application error] ${event.message}`, event.context, event.description);
  }
}

function withBrowserContext(context: ApplicationErrorContext): ApplicationErrorContext {
  if (typeof window === "undefined") return context;
  return { route: window.location.pathname, ...context };
}
