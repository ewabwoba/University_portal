import { AppError, type AppErrorKind, type FieldError } from '../../domain/errors/AppError';

const SERVER_ERROR_MIN_STATUS = 500;

const KIND_BY_STATUS: Readonly<Record<number, AppErrorKind>> = {
  400: 'validation',
  401: 'unauthorized',
  403: 'forbidden',
  404: 'not_found',
  409: 'conflict',
  422: 'validation',
  429: 'rate_limited',
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const asString = (value: unknown): string | undefined =>
  typeof value === 'string' && value !== '' ? value : undefined;

function parseFieldErrors(value: unknown): FieldError[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((entry): FieldError[] => {
    if (!isRecord(entry) || typeof entry['field'] !== 'string') return [];
    const messages = Array.isArray(entry['messages'])
      ? entry['messages'].filter((m): m is string => typeof m === 'string')
      : [];
    return [{ field: entry['field'], messages }];
  });
}

function kindFor(status: number): AppErrorKind {
  const known = KIND_BY_STATUS[status];
  if (known) return known;
  return status >= SERVER_ERROR_MIN_STATUS ? 'server' : 'unknown';
}

/** Converts an RFC 9457 problem-details response (backend ProblemDetails) into an AppError. */
export function mapProblemDetails(status: number, body: unknown, retryAfterHeader?: string | null): AppError {
  const problem = isRecord(body) ? body : {};
  const retry = Number(retryAfterHeader);
  return new AppError({
    kind: kindFor(status),
    status,
    message: asString(problem['detail']) ?? asString(problem['title']) ?? 'The request failed.',
    code: asString(problem['code']),
    correlationId: asString(problem['correlationId']),
    fieldErrors: parseFieldErrors(problem['errors']),
    retryAfterSeconds: Number.isFinite(retry) && retry > 0 ? retry : undefined,
  });
}

/** Used when fetch itself rejects (offline, DNS, CORS). */
export function mapNetworkError(): AppError {
  return new AppError({
    kind: 'network',
    message: 'Cannot reach the server. Check your connection and try again.',
  });
}
