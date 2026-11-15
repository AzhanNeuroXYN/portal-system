import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { ENV } from '../config/env.js';
import { UserRole } from '../constants/roles.js';

export interface AccessTokenPayload {
  userId: string;
  email: string;
  role: UserRole;
  universityId: string;
}

export class TokenUtil {
  public static generateAccessToken(payload: AccessTokenPayload): string {
    return jwt.sign(payload, ENV.JWT_ACCESS_SECRET, {
      expiresIn: '15m',
    });
  }

  public static verifyAccessToken(token: string): AccessTokenPayload {
    return jwt.verify(token, ENV.JWT_ACCESS_SECRET) as AccessTokenPayload;
  }

  public static hashToken(token: string): string {
    return crypto.createHash('sha256').update(token).digest('hex');
  }

  public static generateRefreshToken(familyId?: string): {
    token: string;
    tokenHash: string;
    familyId: string;
    expiresAt: Date;
  } {
    const rawToken = crypto.randomBytes(40).toString('hex');
    const tokenHash = this.hashToken(rawToken);
    const activeFamilyId = familyId || crypto.randomUUID();
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

    return {
      token: rawToken,
      tokenHash,
      familyId: activeFamilyId,
      expiresAt,
    };
  }
}
