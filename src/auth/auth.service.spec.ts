import { UnauthorizedException } from '@nestjs/common';
import { AuthService, hashPassword } from './auth.service';
import type { DatabaseService } from '../database/database.service';

describe('AuthService', () => {
  beforeAll(() => {
    process.env.ADMIN_KEY = 'test-admin-key';
    process.env.AUTH_SECRET = 'test-secret-at-least-long-enough';
  });

  it('logs in a customer with a valid password and rejects a wrong password', async () => {
    const passwordHash = await hashPassword('strong-password');
    const db = {
      query: jest.fn().mockResolvedValue({
        rows: [
          {
            customer_id: 'CUS1',
            full_name: 'Test',
            phone: '0812345678',
            email: null,
            is_active: true,
            password_hash: passwordHash,
          },
        ],
      }),
    } as unknown as DatabaseService;
    const service = new AuthService(db);

    await expect(
      service.loginUser('0812345678', 'strong-password'),
    ).resolves.toMatchObject({ user: { customer_id: 'CUS1' } });
    await expect(
      service.loginUser('0812345678', 'wrong-password'),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('rejects a forged token', () => {
    const db = {} as DatabaseService;
    const service = new AuthService(db);
    expect(() => service.verifyToken('payload.invalid')).toThrow(
      UnauthorizedException,
    );
  });
});
