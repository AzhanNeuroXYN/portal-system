import bcrypt from 'bcryptjs';
import { Types } from 'mongoose';
import { User } from '../../models/User.js';
import { University } from '../../models/University.js';
import { RefreshToken } from '../../models/RefreshToken.js';
import { TokenUtil } from '../../utils/token.js';
import { RegisterInput, LoginInput } from './auth.validator.js';
import { AccountStatus, UserRole } from '../../constants/roles.js';
import { ApiError } from '../../utils/AppError.js';
import { logger } from '../../utils/logger.js';

export interface AuthUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  universityId: string;
  identifier?: string;
  status: AccountStatus;
  isApproved: boolean;
}

export interface AuthResult {
  user: AuthUser;
  accessToken?: string;
  refreshToken?: string;
}

export class AuthService {
  public static async register(input: RegisterInput): Promise<{ user: AuthUser }> {
    // 1. Validate University Exists and is Active
    if (!Types.ObjectId.isValid(input.universityId)) {
      throw new Error('Invalid university ID provided');
    }

    const university = await University.findById(input.universityId);
    if (!university || !university.isActive) {
      throw new Error('Selected university is inactive or does not exist');
    }

    // 2. Check for Duplicate Email in University
    const existingUser = await User.findOne({
      universityId: input.universityId,
      email: input.email.toLowerCase(),
    });

    if (existingUser) {
      throw new Error('An account with this email already exists for this university');
    }

    // 3. Hash Password (Bcrypt salt rounds: 12)
    const salt = await bcrypt.genSalt(12);
    const passwordHash = await bcrypt.hash(input.password, salt);

    // 4. Create User Record with isApproved: false
    const user = await User.create({
      universityId: input.universityId,
      email: input.email.toLowerCase(),
      passwordHash,
      role: input.role,
      firstName: input.firstName,
      lastName: input.lastName,
      identifier: input.identifier,
      status: AccountStatus.ACTIVE,
      isEmailVerified: false,
      isApproved: false,
    });

    logger.info(`New user registered (pending admin approval): ${user.email} (${user.role}) for University: ${university.name}`);

    // Self-registration requirement: Do NOT log them in automatically.
    return {
      user: {
        id: user._id.toString(),
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        universityId: user.universityId.toString(),
        identifier: user.identifier,
        status: user.status,
        isApproved: user.isApproved,
      },
    };
  }

  public static async login(
    input: LoginInput,
    metadata?: { ipAddress?: string; userAgent?: string }
  ): Promise<AuthResult> {
    // 1. Find User by Email
    const user = await User.findOne({ email: input.email.toLowerCase() });
    if (!user) {
      throw new Error('Invalid email or password');
    }

    // 2. Verify Password
    const isPasswordValid = await bcrypt.compare(input.password, user.passwordHash);
    if (!isPasswordValid) {
      throw new Error('Invalid email or password');
    }

    // 3. Check Admin Approval Status (BEFORE issuing JWT tokens)
    if (!user.isApproved) {
      throw new ApiError(403, 'Your account is pending admin approval. Please contact the administration.', 'PENDING_APPROVAL');
    }

    // 4. Verify Account Status
    if (user.status !== AccountStatus.ACTIVE) {
      throw new Error(`Your account is currently ${user.status.toLowerCase()}. Please contact administration.`);
    }

    // 5. Verify University is Active
    const university = await University.findById(user.universityId);
    if (!university || !university.isActive) {
      throw new Error('Your associated university account is currently suspended.');
    }

    // 6. Issue Access Token & New Refresh Token Family
    const accessToken = TokenUtil.generateAccessToken({
      userId: user._id.toString(),
      email: user.email,
      role: user.role,
      universityId: user.universityId.toString(),
    });

    const { token: rawRefreshToken, tokenHash, familyId, expiresAt } =
      TokenUtil.generateRefreshToken();

    await RefreshToken.create({
      userId: user._id,
      tokenHash,
      familyId,
      expiresAt,
      isRevoked: false,
      ipAddress: metadata?.ipAddress,
      userAgent: metadata?.userAgent,
    });

    logger.info(`User logged in: ${user.email} (${user.role})`);

    return {
      user: {
        id: user._id.toString(),
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        universityId: user.universityId.toString(),
        identifier: user.identifier,
        status: user.status,
        isApproved: user.isApproved,
      },
      accessToken,
      refreshToken: rawRefreshToken,
    };
  }

  public static async refresh(
    rawRefreshToken: string,
    metadata?: { ipAddress?: string; userAgent?: string }
  ): Promise<AuthResult> {
    if (!rawRefreshToken) {
      throw new Error('Refresh token is required');
    }

    const tokenHash = TokenUtil.hashToken(rawRefreshToken);
    const tokenRecord = await RefreshToken.findOne({ tokenHash });

    if (!tokenRecord) {
      throw new Error('Invalid refresh token');
    }

    // --- REUSE DETECTION ---
    if (tokenRecord.isRevoked) {
      logger.warn(`Security Alert: Revoked refresh token presented for family ${tokenRecord.familyId}. Revoking family.`);
      await RefreshToken.updateMany({ familyId: tokenRecord.familyId }, { isRevoked: true });
      throw new Error('Security alert: Token reuse detected. All sessions have been terminated. Please log in again.');
    }

    // Check expiration
    if (new Date() > tokenRecord.expiresAt) {
      tokenRecord.isRevoked = true;
      await tokenRecord.save();
      throw new Error('Refresh token has expired. Please log in again.');
    }

    // Verify user
    const user = await User.findById(tokenRecord.userId);
    if (!user || user.status !== AccountStatus.ACTIVE) {
      throw new Error('User account is invalid or suspended');
    }

    if (!user.isApproved) {
      throw new ApiError(403, 'Your account is pending admin approval. Please contact the administration.', 'PENDING_APPROVAL');
    }

    // --- TOKEN ROTATION ---
    const { token: newRawRefreshToken, tokenHash: newTokenHash, familyId, expiresAt } =
      TokenUtil.generateRefreshToken(tokenRecord.familyId);

    tokenRecord.isRevoked = true;
    tokenRecord.replacedByTokenHash = newTokenHash;
    await tokenRecord.save();

    await RefreshToken.create({
      userId: user._id,
      tokenHash: newTokenHash,
      familyId,
      expiresAt,
      isRevoked: false,
      ipAddress: metadata?.ipAddress,
      userAgent: metadata?.userAgent,
    });

    const accessToken = TokenUtil.generateAccessToken({
      userId: user._id.toString(),
      email: user.email,
      role: user.role,
      universityId: user.universityId.toString(),
    });

    return {
      user: {
        id: user._id.toString(),
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        universityId: user.universityId.toString(),
        identifier: user.identifier,
        status: user.status,
        isApproved: user.isApproved,
      },
      accessToken,
      refreshToken: newRawRefreshToken,
    };
  }

  public static async logout(rawRefreshToken?: string): Promise<void> {
    if (!rawRefreshToken) return;

    const tokenHash = TokenUtil.hashToken(rawRefreshToken);
    await RefreshToken.findOneAndUpdate({ tokenHash }, { isRevoked: true });
  }

  public static async getMe(userId: string): Promise<AuthUser> {
    const user = await User.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    return {
      id: user._id.toString(),
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      universityId: user.universityId.toString(),
      identifier: user.identifier,
      status: user.status,
      isApproved: user.isApproved,
    };
  }
}
