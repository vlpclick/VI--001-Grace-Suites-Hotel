import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { NextFunction, Response } from 'express';
import { ROLES } from '../../src/constants/roles';
import { ApiError } from '../../src/utils/ApiError';
import { signLocalJwt } from '../../src/utils/jwt';

const { getDatabasePoolMock, queryMock } = vi.hoisted(() => ({
  getDatabasePoolMock: vi.fn(),
  queryMock: vi.fn(),
}));

vi.mock('../../src/config/database', () => ({
  getDatabasePool: getDatabasePoolMock,
}));

import { authenticate, type AuthenticatedRequest } from '../../src/middlewares/auth.middleware';
import { authorizeRoles } from '../../src/middlewares/role.middleware';

describe('auth & role middlewares', () => {
  beforeEach(() => {
    queryMock.mockReset();
    getDatabasePoolMock.mockReturnValue({ query: queryMock });
  });

  it('rejects missing bearer token with 401', async () => {
    const req = { headers: {} } as AuthenticatedRequest;
    const next = vi.fn();

    await authenticate(req, {} as Response, next as unknown as NextFunction);

    expect(next).toHaveBeenCalledWith(expect.any(ApiError));
    expect((next.mock.calls[0][0] as ApiError).statusCode).toBe(401);
  });

  it('rejects forged JWTs with 401', async () => {
    const req = {
      headers: { authorization: 'Bearer invalid.jwt.signature' },
    } as AuthenticatedRequest;
    const next = vi.fn();

    await authenticate(req, {} as Response, next as unknown as NextFunction);

    expect(next).toHaveBeenCalledWith(expect.any(ApiError));
    expect((next.mock.calls[0][0] as ApiError).statusCode).toBe(401);
  });

  it('attaches verified user and blocks non-admin roles with 403', async () => {
    const token = signLocalJwt({
      sub: 'usr_1',
      email: 'guest@example.com',
      role: ROLES.GUEST,
      sessionId: 'session_1',
    });
    queryMock.mockResolvedValueOnce({
      rows: [{
        id: 'usr_1',
        email: 'guest@example.com',
        role: 'GUEST',
        sessionId: 'session_1',
      }],
    });

    const req = { headers: { authorization: `Bearer ${token}` } } as AuthenticatedRequest;
    const nextAuth = vi.fn();

    await authenticate(req, {} as Response, nextAuth as unknown as NextFunction);

    expect(nextAuth).toHaveBeenCalledWith();
    expect(req.user).toEqual({
      id: 'usr_1',
      email: 'guest@example.com',
      role: ROLES.GUEST,
      sessionId: 'session_1',
    });

    const nextRole = vi.fn();
    authorizeRoles(ROLES.ADMIN, ROLES.STAFF)(req, {} as Response, nextRole as unknown as NextFunction);
    expect(nextRole).toHaveBeenCalledWith(expect.any(ApiError));
    expect((nextRole.mock.calls[0][0] as ApiError).statusCode).toBe(403);
  });
});
