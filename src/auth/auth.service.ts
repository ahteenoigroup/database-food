import {
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { DatabaseService } from '../database/database.service';

type Role = 'user' | 'admin';

export interface AuthPayload {
  sub: string;
  role: Role;
  iat: number;
  exp: number;
}

interface CustomerRow {
  customer_id: string;
  full_name: string;
  phone: string;
  email: string | null;
  is_active: boolean;
}

@Injectable()
export class AuthService {
  private readonly adminKey = process.env.ADMIN_KEY ?? 'P@ssw0rd';
  private readonly authSecret =
    process.env.AUTH_SECRET ?? 'change-this-auth-secret-in-production';
  private readonly expiresInSeconds = 60 * 60 * 24 * 7;

  constructor(private readonly db: DatabaseService) {}

  async loginUser(phone: string) {
    const normalizedPhone = phone.replace(/\s|-/g, '');
    const result = await this.db.query<CustomerRow>(
      `SELECT customer_id, full_name, phone, email, is_active
       FROM customers
       WHERE phone = $1
       LIMIT 1`,
      [normalizedPhone],
    );
    const customer = result.rows[0];
    if (!customer?.is_active) {
      throw new UnauthorizedException('เบอร์โทรศัพท์ไม่ถูกต้องหรือบัญชีถูกระงับ');
    }

    return {
      access_token: this.createToken(customer.customer_id, 'user'),
      token_type: 'Bearer',
      expires_in: this.expiresInSeconds,
      user: {
        customer_id: customer.customer_id,
        full_name: customer.full_name,
        phone: customer.phone,
        email: customer.email,
      },
    };
  }

  loginAdmin(adminKey: string) {
    if (!this.safeEqual(adminKey, this.adminKey)) {
      throw new UnauthorizedException('admin_key ไม่ถูกต้อง');
    }
    return {
      access_token: this.createToken('admin', 'admin'),
      token_type: 'Bearer',
      expires_in: this.expiresInSeconds,
      admin: { role: 'admin' as const },
    };
  }

  verifyToken(token: string): AuthPayload {
    const [encodedPayload, signature] = token.split('.');
    if (!encodedPayload || !signature) {
      throw new UnauthorizedException('access token ไม่ถูกต้อง');
    }
    const expectedSignature = this.sign(encodedPayload);
    if (!this.safeEqual(signature, expectedSignature)) {
      throw new UnauthorizedException('access token ไม่ถูกต้อง');
    }

    try {
      const payload = JSON.parse(
        Buffer.from(encodedPayload, 'base64url').toString('utf8'),
      ) as AuthPayload;
      if (
        !payload.sub ||
        !['user', 'admin'].includes(payload.role) ||
        payload.exp <= Math.floor(Date.now() / 1000)
      ) {
        throw new Error('Invalid or expired payload');
      }
      return payload;
    } catch {
      throw new UnauthorizedException('access token ไม่ถูกต้องหรือหมดอายุ');
    }
  }

  private createToken(subject: string, role: Role) {
    const now = Math.floor(Date.now() / 1000);
    const payload: AuthPayload = {
      sub: subject,
      role,
      iat: now,
      exp: now + this.expiresInSeconds,
    };
    const encodedPayload = Buffer.from(JSON.stringify(payload)).toString(
      'base64url',
    );
    return `${encodedPayload}.${this.sign(encodedPayload)}`;
  }

  private sign(value: string) {
    return createHmac('sha256', this.authSecret)
      .update(value)
      .digest('base64url');
  }

  private safeEqual(left: string, right: string) {
    const leftBuffer = Buffer.from(left);
    const rightBuffer = Buffer.from(right);
    return (
      leftBuffer.length === rightBuffer.length &&
      timingSafeEqual(leftBuffer, rightBuffer)
    );
  }
}
