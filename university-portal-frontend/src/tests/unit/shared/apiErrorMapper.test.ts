import { describe, expect, it } from 'vitest';
import { mapNetworkError, mapProblemDetails } from '../../../shared/infrastructure/http/apiErrorMapper';

describe('mapProblemDetails', () => {
  it('maps a backend validation problem with field errors', () => {
    const error = mapProblemDetails(400, {
      detail: 'Validation failed',
      code: 'VALIDATION_FAILED',
      correlationId: 'abc-1',
      errors: [{ field: 'email', messages: ['must be an email'] }],
    });
    expect(error.kind).toBe('validation');
    expect(error.code).toBe('VALIDATION_FAILED');
    expect(error.correlationId).toBe('abc-1');
    expect(error.fieldErrors).toEqual([{ field: 'email', messages: ['must be an email'] }]);
  });

  it.each([
    [401, 'unauthorized'],
    [403, 'forbidden'],
    [404, 'not_found'],
    [409, 'conflict'],
    [429, 'rate_limited'],
    [503, 'server'],
    [418, 'unknown'],
  ])('maps status %i to %s', (status, kind) => {
    expect(mapProblemDetails(status, {}).kind).toBe(kind);
  });

  it('reads Retry-After for rate limiting', () => {
    expect(mapProblemDetails(429, {}, '30').retryAfterSeconds).toBe(30);
  });

  it('survives a non-JSON body', () => {
    expect(mapProblemDetails(500, undefined).message).toBe('The request failed.');
  });

  it('maps network failures', () => {
    expect(mapNetworkError().kind).toBe('network');
  });
});
