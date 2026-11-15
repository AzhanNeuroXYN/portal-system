import { Request, Response } from 'express';
import { Types } from 'mongoose';
import { User } from '../../models/User.js';
import { ApiResponse } from '../../utils/apiResponse.js';
import { logger } from '../../utils/logger.js';

export class UserController {
  /**
   * PATCH /api/v1/users/:id/approve
   * Approves a registered user account. Admin only.
   */
  public static async approveUser(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const adminUniversityId = (req as any).user?.universityId;

      if (!Types.ObjectId.isValid(id)) {
        ApiResponse.badRequest(res, 'Invalid user ID format');
        return;
      }

      const query: any = { _id: id };
      if (adminUniversityId) {
        query.universityId = adminUniversityId;
      }

      const user = await User.findOne(query);

      if (!user) {
        ApiResponse.notFound(res, 'User not found in this university');
        return;
      }

      user.isApproved = true;
      await user.save();

      logger.info(`User ${user.email} (${user._id}) approved by admin ${(req as any).user?.userId}`);

      ApiResponse.success(res, 'User account approved successfully', {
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
          createdAt: user.createdAt,
        },
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to approve user';
      ApiResponse.error(res, message, 500);
    }
  }

  /**
   * GET /api/v1/users
   * Lists users in the administrator's university with optional filtering by role and approval status.
   */
  public static async listUsers(req: Request, res: Response): Promise<void> {
    try {
      const adminUniversityId = (req as any).user?.universityId;
      const { isApproved, role, search, page = '1', limit = '20' } = req.query;

      const pageNum = Math.max(1, parseInt(page as string, 10) || 1);
      const limitNum = Math.min(100, Math.max(1, parseInt(limit as string, 10) || 20));
      const skip = (pageNum - 1) * limitNum;

      const filter: any = {};
      if (adminUniversityId) {
        filter.universityId = adminUniversityId;
      }

      if (isApproved !== undefined) {
        if (isApproved === 'true') filter.isApproved = true;
        if (isApproved === 'false') filter.isApproved = false;
      }

      if (role && typeof role === 'string' && role !== 'ALL') {
        filter.role = role.toUpperCase();
      }

      if (search && typeof search === 'string') {
        const regex = new RegExp(search.trim(), 'i');
        filter.$or = [
          { firstName: regex },
          { lastName: regex },
          { email: regex },
          { identifier: regex },
        ];
      }

      const [users, total] = await Promise.all([
        User.find(filter)
          .select('-passwordHash')
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limitNum)
          .lean(),
        User.countDocuments(filter),
      ]);

      const formattedUsers = users.map((u: any) => ({
        id: u._id.toString(),
        email: u.email,
        firstName: u.firstName,
        lastName: u.lastName,
        role: u.role,
        universityId: u.universityId?.toString(),
        identifier: u.identifier,
        status: u.status,
        isApproved: u.isApproved ?? false,
        createdAt: u.createdAt,
        updatedAt: u.updatedAt,
      }));

      ApiResponse.success(
        res,
        'Users retrieved successfully',
        { users: formattedUsers },
        200,
        {
          total,
          page: pageNum,
          limit: limitNum,
          totalPages: Math.ceil(total / limitNum),
        }
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to retrieve users';
      ApiResponse.error(res, message, 500);
    }
  }

  /**
   * GET /api/v1/users/:id
   * Get single user details
   */
  public static async getUserById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const adminUniversityId = (req as any).user?.universityId;

      if (!Types.ObjectId.isValid(id)) {
        ApiResponse.badRequest(res, 'Invalid user ID format');
        return;
      }

      const query: any = { _id: id };
      if (adminUniversityId) {
        query.universityId = adminUniversityId;
      }

      const user = await User.findOne(query).select('-passwordHash').lean();

      if (!user) {
        ApiResponse.notFound(res, 'User not found');
        return;
      }

      ApiResponse.success(res, 'User retrieved successfully', {
        user: {
          id: (user as any)._id.toString(),
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
          universityId: user.universityId?.toString(),
          identifier: user.identifier,
          status: user.status,
          isApproved: user.isApproved ?? false,
          createdAt: user.createdAt,
        },
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to retrieve user';
      ApiResponse.error(res, message, 500);
    }
  }
}
