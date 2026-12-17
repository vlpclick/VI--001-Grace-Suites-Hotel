import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import type { AddressInfo } from 'node:net';

const { checkDatabaseHealthMock, getDatabasePoolMock, queryMock } = vi.hoisted(() => ({
  checkDatabaseHealthMock: vi.fn(),
  getDatabasePoolMock: vi.fn(),
  queryMock: vi.fn(),
}));

vi.mock('../../src/config/database', () => ({
  checkDatabaseHealth: checkDatabaseHealthMock,
  getDatabasePool: getDatabasePoolMock,
}));

import app from '../../src/app';
import { clearRateLimitBucketsForTest } from '../../src/middlewares/rateLimit.middleware';

describe('API integration', () => {
  let server: ReturnType<typeof app.listen>;
  let baseUrl: string;

  beforeAll(async () => {
    await new Promise<void>((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        const address = server.address() as AddressInfo;
        baseUrl = `http://127.0.0.1:${address.port}`;
        resolve();
      });
    });
  });

  afterAll(async () => {
    await new Promise<void>((resolve, reject) => {
      server.close((err) => (err ? reject(err) : resolve()));
    });
  });

  beforeEach(() => {
    clearRateLimitBucketsForTest();
    checkDatabaseHealthMock.mockReset();
    queryMock.mockReset();
    getDatabasePoolMock.mockReturnValue({ query: queryMock });
  });

  it('GET /api/v1/health returns connected when database responds', async () => {
    checkDatabaseHealthMock.mockResolvedValueOnce(undefined);

    const res = await fetch(`${baseUrl}/api/v1/health`);
    const body = (await res.json()) as { success: boolean; data: { database: string } };

    expect(res.status).toBe(200);
    expect(body.success).toBe(true);
    expect(body.data.database).toBe('connected');
  });

  it('GET /api/v1/payments/methods returns accepted payment methods', async () => {
    const res = await fetch(`${baseUrl}/api/v1/payments/methods`);
    const body = (await res.json()) as { success: boolean; data: Array<{ value: string }> };

    expect(res.status).toBe(200);
    expect(body.success).toBe(true);
    expect(body.data.some((m) => m.value === 'PAY_AT_HOTEL')).toBe(true);
  });

  it('GET /api/v1/admin/overview rejects unauthenticated requests with 401', async () => {
    const res = await fetch(`${baseUrl}/api/v1/admin/overview`);
    expect(res.status).toBe(401);
  });

  it('POST /api/v1/contact persists valid inquiries', async () => {
    queryMock.mockResolvedValueOnce({
      rows: [{ id: 'inq_1', createdAt: new Date('2026-12-17T00:00:00.000Z') }],
    });

    const res = await fetch(`${baseUrl}/api/v1/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Clara Vance',
        email: 'clara@example.com',
        topic: 'Events and groups',
        message: 'Looking for 4 rooms next month.',
      }),
    });

    expect(res.status).toBe(201);
    expect(queryMock).toHaveBeenCalledWith(
      expect.stringContaining('INSERT INTO "contact_inquiries"'),
      expect.arrayContaining(['clara@example.com', 'Events and groups']),
    );
  });
});
