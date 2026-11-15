import { Types } from 'mongoose';
import { Course, ICourse } from '../../models/Course.js';
import { Department } from '../../models/Department.js';
import { Program } from '../../models/Program.js';
import { User } from '../../models/User.js';
import { Enrollment } from '../../models/Enrollment.js';
import { CourseMaterial } from '../../models/CourseMaterial.js';
import { UserRole } from '../../constants/roles.js';
import { CreateCourseInput, UpdateCourseInput, QueryCourseInput } from './course.validator.js';
import { AnalyticsService } from '../analytics/analytics.service.js';
import { AuditAction } from '../../models/AuditLog.js';

export class CourseService {
  static async createCourse(universityId: string, input: CreateCourseInput): Promise<ICourse> {
    const existing = await Course.findOne({
      universityId: new Types.ObjectId(universityId),
      code: input.code.toUpperCase().trim(),
    });

    if (existing) {
      const error: any = new Error(`Course code '${input.code.toUpperCase()}' is already registered in this university`);
      error.statusCode = 409;
      error.code = 'COURSE_CODE_DUPLICATE';
      throw error;
    }

    // Verify Department
    const department = await Department.findOne({
      _id: new Types.ObjectId(input.departmentId),
      universityId: new Types.ObjectId(universityId),
    });
    if (!department) {
      const error: any = new Error('Academic department not found in this university');
      error.statusCode = 404;
      error.code = 'DEPARTMENT_NOT_FOUND';
      throw error;
    }

    // Verify Program
    const program = await Program.findOne({
      _id: new Types.ObjectId(input.programId),
      universityId: new Types.ObjectId(universityId),
    });
    if (!program) {
      const error: any = new Error('Degree program not found in this university');
      error.statusCode = 404;
      error.code = 'PROGRAM_NOT_FOUND';
      throw error;
    }

    // Verify Assigned Teacher if provided
    let assignedTeacherObjectId: Types.ObjectId | undefined;
    if (input.assignedTeacherId && input.assignedTeacherId.trim() !== '') {
      const teacher = await User.findOne({
        _id: new Types.ObjectId(input.assignedTeacherId),
        universityId: new Types.ObjectId(universityId),
        role: UserRole.TEACHER,
      });
      if (!teacher) {
        const error: any = new Error('Assigned instructor not found or is not a teacher in this university');
        error.statusCode = 404;
        error.code = 'TEACHER_NOT_FOUND';
        throw error;
      }
      assignedTeacherObjectId = teacher._id;
    }

    const course = await Course.create({
      universityId: new Types.ObjectId(universityId),
      departmentId: department._id,
      programId: program._id,
      title: input.title.trim(),
      code: input.code.toUpperCase().trim(),
      creditHours: input.creditHours,
      assignedTeacherId: assignedTeacherObjectId,
      isActive: input.isActive ?? true,
    });

    // Record audit log entry (non-blocking)
    AnalyticsService.recordAuditLog({
      universityId: course.universityId,
      actorId: assignedTeacherObjectId || course.universityId,
      action: AuditAction.CREATE,
      targetEntity: 'Course',
      targetId: course._id,
      metadata: {
        code: course.code,
        title: course.title,
        creditHours: course.creditHours,
      },
    }).catch(() => {});

    return course;
  }

  static async updateCourse(
    universityId: string,
    courseId: string,
    input: UpdateCourseInput
  ): Promise<ICourse> {
    const course = await Course.findOne({
      _id: new Types.ObjectId(courseId),
      universityId: new Types.ObjectId(universityId),
    });

    if (!course) {
      const error: any = new Error('Course not found');
      error.statusCode = 404;
      error.code = 'COURSE_NOT_FOUND';
      throw error;
    }

    if (input.code && input.code.toUpperCase().trim() !== course.code) {
      const existing = await Course.findOne({
        universityId: new Types.ObjectId(universityId),
        code: input.code.toUpperCase().trim(),
        _id: { $ne: course._id },
      });
      if (existing) {
        const error: any = new Error(`Course code '${input.code.toUpperCase()}' is already in use by another course`);
        error.statusCode = 409;
        error.code = 'COURSE_CODE_DUPLICATE';
        throw error;
      }
      course.code = input.code.toUpperCase().trim();
    }

    if (input.departmentId) {
      const department = await Department.findOne({
        _id: new Types.ObjectId(input.departmentId),
        universityId: new Types.ObjectId(universityId),
      });
      if (!department) {
        const error: any = new Error('Academic department not found');
        error.statusCode = 404;
        error.code = 'DEPARTMENT_NOT_FOUND';
        throw error;
      }
      course.departmentId = department._id;
    }

    if (input.programId) {
      const program = await Program.findOne({
        _id: new Types.ObjectId(input.programId),
        universityId: new Types.ObjectId(universityId),
      });
      if (!program) {
        const error: any = new Error('Degree program not found');
        error.statusCode = 404;
        error.code = 'PROGRAM_NOT_FOUND';
        throw error;
      }
      course.programId = program._id;
    }

    if (input.assignedTeacherId !== undefined) {
      if (input.assignedTeacherId === null || input.assignedTeacherId.trim() === '') {
        course.assignedTeacherId = undefined;
      } else {
        const teacher = await User.findOne({
          _id: new Types.ObjectId(input.assignedTeacherId),
          universityId: new Types.ObjectId(universityId),
          role: UserRole.TEACHER,
        });
        if (!teacher) {
          const error: any = new Error('Assigned instructor not found or is not a teacher in this university');
          error.statusCode = 404;
          error.code = 'TEACHER_NOT_FOUND';
          throw error;
        }
        course.assignedTeacherId = teacher._id;
      }
    }

    if (input.title) course.title = input.title.trim();
    if (input.creditHours) course.creditHours = input.creditHours;
    if (input.isActive !== undefined) course.isActive = input.isActive;

    await course.save();
    return course;
  }

  static async getCourseById(universityId: string, courseId: string): Promise<any> {
    const course = await Course.findOne({
      _id: new Types.ObjectId(courseId),
      universityId: new Types.ObjectId(universityId),
    })
      .populate('departmentId', 'name code')
      .populate('programId', 'name code degreeLevel')
      .populate('assignedTeacherId', 'firstName lastName email identifier');

    if (!course) {
      const error: any = new Error('Course not found');
      error.statusCode = 404;
      error.code = 'COURSE_NOT_FOUND';
      throw error;
    }

    const enrollmentCount = await Enrollment.countDocuments({
      courseId: course._id,
      status: 'ENROLLED',
    });

    const materialCount = await CourseMaterial.countDocuments({
      courseId: course._id,
      isPublished: true,
    });

    return {
      ...course.toJSON(),
      enrollmentCount,
      materialCount,
    };
  }

  static async listCourses(universityId: string, query: QueryCourseInput): Promise<any> {
    const filter: any = { universityId: new Types.ObjectId(universityId) };

    if (query.departmentId) {
      filter.departmentId = new Types.ObjectId(query.departmentId);
    }
    if (query.programId) {
      filter.programId = new Types.ObjectId(query.programId);
    }
    if (query.assignedTeacherId) {
      filter.assignedTeacherId = new Types.ObjectId(query.assignedTeacherId);
    }
    if (query.isActive !== undefined) {
      filter.isActive = query.isActive;
    }
    if (query.search) {
      filter.$or = [
        { title: { $regex: query.search, $options: 'i' } },
        { code: { $regex: query.search, $options: 'i' } },
      ];
    }

    const page = query.page || 1;
    const limit = query.limit || 50;
    const skip = (page - 1) * limit;

    const [courses, total] = await Promise.all([
      Course.find(filter)
        .populate('departmentId', 'name code')
        .populate('programId', 'name code degreeLevel')
        .populate('assignedTeacherId', 'firstName lastName email identifier')
        .sort({ code: 1 })
        .skip(skip)
        .limit(limit),
      Course.countDocuments(filter),
    ]);

    // Attach enrollment counts in parallel
    const courseIds = courses.map((c) => c._id);
    const enrollmentCounts = await Enrollment.aggregate([
      { $match: { courseId: { $in: courseIds }, status: 'ENROLLED' } },
      { $group: { _id: '$courseId', count: { $sum: 1 } } },
    ]);

    const countMap = new Map<string, number>();
    enrollmentCounts.forEach((ec) => countMap.set(ec._id.toString(), ec.count));

    const enriched = courses.map((course) => ({
      ...course.toJSON(),
      enrolledCount: countMap.get(course._id.toString()) || 0,
    }));

    return {
      courses: enriched,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  static async getAssignedCourses(universityId: string, teacherId: string): Promise<any[]> {
    const courses = await Course.find({
      universityId: new Types.ObjectId(universityId),
      assignedTeacherId: new Types.ObjectId(teacherId),
    })
      .populate('departmentId', 'name code')
      .populate('programId', 'name code degreeLevel')
      .sort({ code: 1 });

    const courseIds = courses.map((c) => c._id);

    const [enrollmentCounts, materialCounts] = await Promise.all([
      Enrollment.aggregate([
        { $match: { courseId: { $in: courseIds }, status: 'ENROLLED' } },
        { $group: { _id: '$courseId', count: { $sum: 1 } } },
      ]),
      CourseMaterial.aggregate([
        { $match: { courseId: { $in: courseIds } } },
        { $group: { _id: '$courseId', count: { $sum: 1 } } },
      ]),
    ]);

    const enrollMap = new Map<string, number>();
    enrollmentCounts.forEach((ec) => enrollMap.set(ec._id.toString(), ec.count));

    const materialMap = new Map<string, number>();
    materialCounts.forEach((mc) => materialMap.set(mc._id.toString(), mc.count));

    return courses.map((course) => ({
      ...course.toJSON(),
      enrolledCount: enrollMap.get(course._id.toString()) || 0,
      materialCount: materialMap.get(course._id.toString()) || 0,
    }));
  }

  static async deleteCourse(universityId: string, courseId: string): Promise<void> {
    const course = await Course.findOne({
      _id: new Types.ObjectId(courseId),
      universityId: new Types.ObjectId(universityId),
    });

    if (!course) {
      const error: any = new Error('Course not found');
      error.statusCode = 404;
      error.code = 'COURSE_NOT_FOUND';
      throw error;
    }

    const activeEnrollments = await Enrollment.countDocuments({
      courseId: course._id,
      status: 'ENROLLED',
    });

    if (activeEnrollments > 0) {
      const error: any = new Error(
        `Cannot delete course '${course.code}' because it has ${activeEnrollments} active enrolled student(s). Deactivate the course instead.`
      );
      error.statusCode = 409;
      error.code = 'COURSE_HAS_ACTIVE_ENROLLMENTS';
      throw error;
    }

    await Promise.all([
      Course.deleteOne({ _id: course._id }),
      CourseMaterial.deleteMany({ courseId: course._id }),
    ]);
  }
}
