import { Request, Response, NextFunction } from 'express';
import { ApiResponse } from '../utils/apiResponse.js';
import { TokenUtil, AccessTokenPayload } from '../utils/token.js';
import { User } from '../models/User.js';
import { UserRole, AccountStatus } from '../constants/roles.js';

// Extend Express Request interface
declare global {
  namespace Express {
    interface Request {
      user?: AccessTokenPayload;
    }
  }
}

export const authenticateToken = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    ApiResponse.unauthorized(res, 'Authentication token is missing or malformed', 'AUTH_TOKEN_MISSING');
    return;
  }

  const token = authHeader.split(' ')[1];

  try {
    const payload = TokenUtil.verifyAccessToken(token);

    // Verify user still exists and is ACTIVE
    const user = await User.findById(payload.userId);
    if (!user) {
      ApiResponse.unauthorized(res, 'User account no longer exists', 'USER_NOT_FOUND');
      return;
    }

    if (user.status !== AccountStatus.ACTIVE) {
      ApiResponse.forbidden(res, `Account is currently ${user.status.toLowerCase()}`, 'ACCOUNT_INACTIVE');
      return;
    }

    req.user = {
      userId: user._id.toString(),
      email: user.email,
      role: user.role,
      universityId: user.universityId.toString(),
    };

    next();
  } catch (error) {
    ApiResponse.unauthorized(res, 'Invalid or expired access token', 'TOKEN_EXPIRED_OR_INVALID');
  }
};

export const requireRole = (allowedRoles: UserRole[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      ApiResponse.unauthorized(res, 'Authentication required', 'AUTHENTICATION_REQUIRED');
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      ApiResponse.forbidden(
        res,
        `Access denied. Role '${req.user.role}' is not authorized to access this resource.`,
        'INSUFFICIENT_PERMISSIONS'
      );
      return;
    }

    next();
  };
};

export const requireTenant = (paramName: string = 'universityId') => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      ApiResponse.unauthorized(res, 'Authentication required', 'AUTHENTICATION_REQUIRED');
      return;
    }

    const requestedUniversityId =
      req.params[paramName] || req.query[paramName] || req.body[paramName];

    if (requestedUniversityId && requestedUniversityId !== req.user.universityId) {
      // Super admins could bypass in later stages if multi-university view is implemented,
      // but for strict Step 2 tenant isolation, cross-university access is blocked.
      if (req.user.role !== UserRole.ADMIN) {
        ApiResponse.forbidden(
          res,
          'Cross-university data access is strictly forbidden.',
          'TENANT_ACCESS_DENIED'
        );
        return;
      }
    }

    next();
  };
};
