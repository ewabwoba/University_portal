/** Why a request or operation failed, independent of transport details. */
export type AppErrorKind =
  | 'validation'
  | 'unauthorized'
  | 'forbidden'
  | 'not_found'
  | 'conflict'
  | 'rate_limited'
  | 'network'
  | 'server'
  | 'unknown';

/** A single invalid field reported by the backend. */
export interface FieldError {
  readonly field: string;
  readonly messages: readonly string[];
}

export interface AppErrorInit {
  readonly kind: AppErrorKind;
  readonly message: string;
  /** Stable backend error code (ProblemDetails.code), when present. */
  readonly code?: string | undefined;
  readonly status?: number | undefined;
  readonly correlationId?: string | undefined;
  readonly fieldErrors?: readonly FieldError[] | undefined;
  /** Seconds to wait before retrying (rate limiting). */
  readonly retryAfterSeconds?: number | undefined;
}

/** The single error type the UI layers handle; use `kind` to branch. */
export class AppError extends Error {
  readonly kind: AppErrorKind;
  readonly code: string | undefined;
  readonly status: number | undefined;
  readonly correlationId: string | undefined;
  readonly fieldErrors: readonly FieldError[];
  readonly retryAfterSeconds: number | undefined;

  constructor(init: AppErrorInit) {
    super(init.message);
    this.name = 'AppError';
    this.kind = init.kind;
    this.code = init.code;
    this.status = init.status;
    this.correlationId = init.correlationId;
    this.fieldErrors = init.fieldErrors ?? [];
    this.retryAfterSeconds = init.retryAfterSeconds;
  }
}

export const isAppError = (value: unknown): value is AppError => value instanceof AppError;
