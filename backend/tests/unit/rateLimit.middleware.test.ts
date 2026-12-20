import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { NextFunction, Request, Response } from 'express';
import { ApiError } from '../../src/utils/ApiError';

const { getDatabasePoolMock, queryMock } = vi.hoisted(() => ({
  getDatabasePoolMock: vi.fn(),
  queryMock: vi.fn(),
}));

vi.mock('../../src/config/database', () => ({
  getDatabasePool: getDatabasePoolMock,
}));

import { createDatabaseRateLimiter } from '../../src/middlewares/rateLimit.middleware';

describe('database rate limiter', () => {
  beforeEach(() => {
    queryMock.mockReset();
    getDatabasePoolMock.mockReset();
    getDatabasePoolMock.mockReturnValue({ query: queryMock });
  });

  it('rejects a request after the persisted limit is exceeded', async () => {
    queryMock.mockResolvedValueOnce({ rows: [{ count: 21 }] });
    const next = vi.fn();
    const req = { ip: '127.0.0.1' } as Request;

    await createDatabaseRateLimiter({ max: 20, windowMs: 60_000, keyPrefix: 'auth' })(
      req,
      {} as Response,
      next as unknown as NextFunction,
    );

    expect(next).toHaveBeenCalledWith(expect.any(ApiError));
    expect((next.mock.calls[0][0] as ApiError).statusCode).toBe(429);
  });
});
