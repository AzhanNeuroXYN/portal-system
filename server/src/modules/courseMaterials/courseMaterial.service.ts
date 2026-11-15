import { Types } from 'mongoose';
import { CourseMaterial, ICourseMaterial } from '../../models/CourseMaterial.js';
import { Course } from '../../models/Course.js';
import { Enrollment, EnrollmentStatus } from '../../models/Enrollment.js';
import { UserRole } from '../../constants/roles.js';
import { CreateMaterialInput, UpdateMaterialInput } from './courseMaterial.validator.js';

export class CourseMaterialService {
  static async createMaterial(
    universityId: string,
    userId: string,
    userRole: string,
    input: CreateMaterialInput
  ): Promise<ICourseMaterial> {
    const course = await Course.findOne({
      _id: new Types.ObjectId(input.courseId),
      universityId: new Types.ObjectId(universityId),
    });

    if (!course) {
      const error: any = new Error('Course not found in this university');
      error.statusCode = 404;
      error.code = 'COURSE_NOT_FOUND';
      throw error;
    }

    // Role check: Only the assigned instructor or Admin can upload materials
    if (userRole === UserRole.TEACHER) {
      if (!course.assignedTeacherId || course.assignedTeacherId.toString() !== userId) {
        const error: any = new Error(
          'Access denied. Only the assigned instructor or administrator can upload course study materials.'
        );
        error.statusCode = 403;
        error.code = 'NOT_COURSE_INSTRUCTOR';
        throw error;
      }
    }

    const material = await CourseMaterial.create({
      courseId: course._id,
      uploaderId: new Types.ObjectId(userId),
      universityId: new Types.ObjectId(universityId),
      title: input.title.trim(),
      description: input.description?.trim(),
      materialType: input.materialType,
      fileUrl: input.fileUrl.trim(),
      isPublished: input.isPublished ?? true,
    });

    return material;
  }

  static async getMaterialsByCourse(
    universityId: string,
    courseId: string,
    userId: string,
    userRole: string
  ): Promise<{ course: any; materials: any[] }> {
    const course = await Course.findOne({
      _id: new Types.ObjectId(courseId),
      universityId: new Types.ObjectId(universityId),
    })
      .populate('departmentId', 'name code')
      .populate('programId', 'name code')
      .populate('assignedTeacherId', 'firstName lastName email identifier');

    if (!course) {
      const error: any = new Error('Course not found');
      error.statusCode = 404;
      error.code = 'COURSE_NOT_FOUND';
      throw error;
    }

    // Access control:
    // If student: must be actively enrolled in this course to view materials
    if (userRole === UserRole.STUDENT) {
      const activeEnrollment = await Enrollment.findOne({
        universityId: new Types.ObjectId(universityId),
        courseId: course._id,
        studentId: new Types.ObjectId(userId),
        status: EnrollmentStatus.ENROLLED,
      });

      if (!activeEnrollment) {
        const error: any = new Error(
          'You must be actively enrolled in this course to access lecture notes, slides, and study materials.'
        );
        error.statusCode = 403;
        error.code = 'ENROLLMENT_REQUIRED';
        throw error;
      }

      // Students only see published materials
      const materials = await CourseMaterial.find({
        courseId: course._id,
        universityId: new Types.ObjectId(universityId),
        isPublished: true,
      })
        .populate('uploaderId', 'firstName lastName email')
        .sort({ createdAt: -1 });

      return { course: course.toJSON(), materials };
    }

    // If teacher: assigned instructor can see all materials (including drafts)
    if (userRole === UserRole.TEACHER) {
      const isAssigned =
        course.assignedTeacherId &&
        (typeof course.assignedTeacherId === 'object' && '_id' in (course.assignedTeacherId as any)
          ? (course.assignedTeacherId as any)._id.toString() === userId
          : course.assignedTeacherId.toString() === userId);

      if (!isAssigned) {
        const error: any = new Error(
          'You are not authorized to manage or view materials for a course you do not teach.'
        );
        error.statusCode = 403;
        error.code = 'NOT_COURSE_INSTRUCTOR';
        throw error;
      }
    }

    // Teachers (assigned) and Admins see all materials
    const materials = await CourseMaterial.find({
      courseId: course._id,
      universityId: new Types.ObjectId(universityId),
    })
      .populate('uploaderId', 'firstName lastName email')
      .sort({ createdAt: -1 });

    return { course: course.toJSON(), materials };
  }

  static async getMaterialById(
    universityId: string,
    materialId: string,
    userId: string,
    userRole: string
  ): Promise<ICourseMaterial> {
    const material = await CourseMaterial.findOne({
      _id: new Types.ObjectId(materialId),
      universityId: new Types.ObjectId(universityId),
    }).populate('uploaderId', 'firstName lastName email');

    if (!material) {
      const error: any = new Error('Course material not found');
      error.statusCode = 404;
      error.code = 'MATERIAL_NOT_FOUND';
      throw error;
    }

    if (userRole === UserRole.STUDENT) {
      if (!material.isPublished) {
        const error: any = new Error('This study material is currently in draft status');
        error.statusCode = 403;
        error.code = 'MATERIAL_UNPUBLISHED';
        throw error;
      }

      const activeEnrollment = await Enrollment.findOne({
        universityId: new Types.ObjectId(universityId),
        courseId: material.courseId,
        studentId: new Types.ObjectId(userId),
        status: EnrollmentStatus.ENROLLED,
      });

      if (!activeEnrollment) {
        const error: any = new Error('You must be enrolled in this course to view this material');
        error.statusCode = 403;
        error.code = 'ENROLLMENT_REQUIRED';
        throw error;
      }
    }

    return material;
  }

  static async updateMaterial(
    universityId: string,
    materialId: string,
    userId: string,
    userRole: string,
    input: UpdateMaterialInput
  ): Promise<ICourseMaterial> {
    const material = await CourseMaterial.findOne({
      _id: new Types.ObjectId(materialId),
      universityId: new Types.ObjectId(universityId),
    });

    if (!material) {
      const error: any = new Error('Course material not found');
      error.statusCode = 404;
      error.code = 'MATERIAL_NOT_FOUND';
      throw error;
    }

    const course = await Course.findById(material.courseId);
    if (!course) {
      const error: any = new Error('Associated course not found');
      error.statusCode = 404;
      error.code = 'COURSE_NOT_FOUND';
      throw error;
    }

    if (userRole === UserRole.TEACHER) {
      if (!course.assignedTeacherId || course.assignedTeacherId.toString() !== userId) {
        const error: any = new Error('Only the assigned course instructor or administrator can edit this material');
        error.statusCode = 403;
        error.code = 'NOT_COURSE_INSTRUCTOR';
        throw error;
      }
    }

    if (input.title) material.title = input.title.trim();
    if (input.description !== undefined) material.description = input.description.trim();
    if (input.materialType) material.materialType = input.materialType;
    if (input.fileUrl) material.fileUrl = input.fileUrl.trim();
    if (input.isPublished !== undefined) material.isPublished = input.isPublished;

    await material.save();
    return material;
  }

  static async deleteMaterial(
    universityId: string,
    materialId: string,
    userId: string,
    userRole: string
  ): Promise<void> {
    const material = await CourseMaterial.findOne({
      _id: new Types.ObjectId(materialId),
      universityId: new Types.ObjectId(universityId),
    });

    if (!material) {
      const error: any = new Error('Course material not found');
      error.statusCode = 404;
      error.code = 'MATERIAL_NOT_FOUND';
      throw error;
    }

    const course = await Course.findById(material.courseId);
    if (!course) {
      const error: any = new Error('Associated course not found');
      error.statusCode = 404;
      error.code = 'COURSE_NOT_FOUND';
      throw error;
    }

    if (userRole === UserRole.TEACHER) {
      if (!course.assignedTeacherId || course.assignedTeacherId.toString() !== userId) {
        const error: any = new Error('Only the assigned course instructor or administrator can delete this material');
        error.statusCode = 403;
        error.code = 'NOT_COURSE_INSTRUCTOR';
        throw error;
      }
    }

    await CourseMaterial.deleteOne({ _id: material._id });
  }
}
