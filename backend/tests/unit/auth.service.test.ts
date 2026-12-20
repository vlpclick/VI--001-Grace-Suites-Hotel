import { beforeEach, describe, expect, it, vi } from 'vitest';
import { verifyLocalJwt } from '../../src/utils/jwt';

const { getDatabasePoolMock, queryMock, sendVerificationMock, sendResetMock } = vi.hoisted(() => ({
  getDatabasePoolMock: vi.fn(),
  queryMock: vi.fn(),
  sendVerificationMock: vi.fn(),
  sendResetMock: vi.fn(),
}));

vi.mock('../../src/config/database', () => ({
  getDatabasePool: getDatabasePoolMock,
}));

vi.mock('../../src/services/email.service', () => ({
  emailService: {
    sendEmailVerification: sendVerificationMock,
    sendPasswordReset: sendResetMock,
  },
}));

import { authService } from '../../src/services/auth.service';

describe('auth service', () => {
  beforeEach(() => {
    queryMock.mockReset();
    getDatabasePoolMock.mockReset();
    getDatabasePoolMock.mockReturnValue({ query: queryMock });
    sendVerificationMock.mockReset();
    sendResetMock.mockReset();
  });

  it('rotates refresh tokens and creates a session-bound access token', async () => {
    const future = new Date(Date.now() + 60_000);
    queryMock
      .mockResolvedValueOnce({
        rows: [{
          sessionId: 'session_1',
          userId: 'usr_1',
          expiresAt: future,
          revokedAt: null,
          id: 'usr_1',
          fullName: 'Guest',
          email: 'guest@example.com',
          phone: null,
          passwordHash: 'hash',
          emailVerifiedAt: new Date(),
          role: 'GUEST',
          createdAt: new Date(),
          updatedAt: new Date(),
        }],
      })
      .mockResolvedValueOnce({ rows: [{ id: 'session_1' }], rowCount: 1 });

    const session = await authService.refresh('old-refresh-token');
    const payload = verifyLocalJwt(session.token);

    expect(payload?.sub).toBe('usr_1');
    expect(payload?.sessionId).toBe('session_1');
    expect(session.refreshToken).not.toBe('old-refresh-token');
    expect(queryMock).toHaveBeenCalledTimes(2);
  });

  it('returns a generic forgot-password response path for unknown accounts', async () => {
    queryMock.mockResolvedValueOnce({ rows: [] });

    await authService.forgotPassword('unknown@example.com');

    expect(sendResetMock).not.toHaveBeenCalled();
    expect(queryMock).toHaveBeenCalledTimes(1);
  });
});
