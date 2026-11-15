import { Types } from 'mongoose';
import { Enrollment, IEnrollment, EnrollmentStatus } from '../../models/Enrollment.js';
import { Course } from '../../models/Course.js';
import { AcademicSemester, SemesterStatus } from '../../models/AcademicSemester.js';
import { UserRole } from '../../constants/roles.js';
import { CreateEnrollmentInput } from './enrollment.validator.js';

export class EnrollmentService {
  static async enrollStudent(
    universityId: string,
    studentId: string,
    input: CreateEnrollmentInput
  ): Promise<IEnrollment> {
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

    if (!course.isActive) {
      const error: any = new Error(`Course '${course.code}' is currently inactive and not accepting enrollments`);
      error.statusCode = 400;
      error.code = 'COURSE_INACTIVE';
      throw error;
    }

    // Determine target semester
    let targetSemesterId: Types.ObjectId;

    if (input.semesterId && input.semesterId.trim() !== '') {
      const semester = await AcademicSemester.findOne({
        _id: new Types.ObjectId(input.semesterId),
        universityId: new Types.ObjectId(universityId),
      });
      if (!semester) {
        const error: any = new Error('Academic semester not found in this university');
        error.statusCode = 404;
        error.code = 'SEMESTER_NOT_FOUND';
        throw error;
      }
      targetSemesterId = semester._id;
    } else {
      // Find active semester
      let activeSemester = await AcademicSemester.findOne({
        universityId: new Types.ObjectId(universityId),
        status: SemesterStatus.ACTIVE,
        isActive: true,
      });

      if (!activeSemester) {
        // Fall back to any semester marked active in this university
        activeSemester = await AcademicSemester.findOne({
          universityId: new Types.ObjectId(universityId),
          isActive: true,
        }).sort({ createdAt: -1 });
      }

      if (!activeSemester) {
        const error: any = new Error('No active academic semester found for enrollment in this university');
        error.statusCode = 400;
        error.code = 'ACTIVE_SEMESTER_REQUIRED';
        throw error;
      }

      targetSemesterId = activeSemester._id;
    }

    // Check existing enrollment
    const existingEnrollment = await Enrollment.findOne({
      studentId: new Types.ObjectId(studentId),
      courseId: course._id,
      semesterId: targetSemesterId,
    });

    if (existingEnrollment) {
      if (existingEnrollment.status === EnrollmentStatus.ENROLLED) {
        const error: any = new Error(`You are already enrolled in course '${course.code}' for this semester`);
        error.statusCode = 409;
        error.code = 'ENROLLMENT_DUPLICATE';
        throw error;
      }

      // Re-enroll if previously DROPPED
      existingEnrollment.status = EnrollmentStatus.ENROLLED;
      existingEnrollment.enrollmentDate = new Date();
      existingEnrollment.droppedAt = undefined;
      await existingEnrollment.save();
      return existingEnrollment;
    }

    const newEnrollment = await Enrollment.create({
      studentId: new Types.ObjectId(studentId),
      courseId: course._id,
      semesterId: targetSemesterId,
      universityId: new Types.ObjectId(universityId),
      enrollmentDate: new Date(),
      status: EnrollmentStatus.ENROLLED,
    });

    return newEnrollment;
  }

  static async getMyEnrollments(universityId: string, studentId: string): Promise<any[]> {
    const enrollments = await Enrollment.find({
      universityId: new Types.ObjectId(universityId),
      studentId: new Types.ObjectId(studentId),
    })
      .populate({
        path: 'courseId',
        select: 'title code creditHours isActive departmentId programId assignedTeacherId',
        populate: [
          { path: 'departmentId', select: 'name code' },
          { path: 'programId', select: 'name code' },
          { path: 'assignedTeacherId', select: 'firstName lastName email identifier' },
        ],
      })
      .populate('semesterId', 'name academicYear status')
      .sort({ createdAt: -1 });

    return enrollments;
  }

  static async getCourseEnrollments(
    universityId: string,
    courseId: string,
    callerUserId: string,
    callerRole: string
  ): Promise<any> {
    const course = await Course.findOne({
      _id: new Types.ObjectId(courseId),
      universityId: new Types.ObjectId(universityId),
    }).populate('departmentId', 'name code');

    if (!course) {
      const error: any = new Error('Course not found');
      error.statusCode = 404;
      error.code = 'COURSE_NOT_FOUND';
      throw error;
    }

    if (
      callerRole === UserRole.TEACHER &&
      (!course.assignedTeacherId || course.assignedTeacherId.toString() !== callerUserId)
    ) {
      const error: any = new Error('You are not authorized to view student enrollments for a course you do not teach');
      error.statusCode = 403;
      error.code = 'NOT_COURSE_INSTRUCTOR';
      throw error;
    }

    const enrollments = await Enrollment.find({
      universityId: new Types.ObjectId(universityId),
      courseId: course._id,
    })
      .populate('studentId', 'firstName lastName email identifier')
      .populate('semesterId', 'name academicYear status')
      .sort({ createdAt: -1 });

    return {
      course: course.toJSON(),
      enrollments,
      totalEnrolled: enrollments.filter((e) => e.status === EnrollmentStatus.ENROLLED).length,
    };
  }

  static async dropEnrollment(
    universityId: string,
    studentId: string,
    enrollmentId: string
  ): Promise<IEnrollment> {
    const enrollment = await Enrollment.findOne({
      _id: new Types.ObjectId(enrollmentId),
      universityId: new Types.ObjectId(universityId),
      studentId: new Types.ObjectId(studentId),
    });

    if (!enrollment) {
      const error: any = new Error('Enrollment record not found');
      error.statusCode = 404;
      error.code = 'ENROLLMENT_NOT_FOUND';
      throw error;
    }

    if (enrollment.status === EnrollmentStatus.DROPPED) {
      const error: any = new Error('Course enrollment is already dropped');
      error.statusCode = 400;
      error.code = 'ALREADY_DROPPED';
      throw error;
    }

    if (enrollment.status === EnrollmentStatus.COMPLETED) {
      const error: any = new Error('Cannot drop an already completed course enrollment');
      error.statusCode = 400;
      error.code = 'CANNOT_DROP_COMPLETED';
      throw error;
    }

    enrollment.status = EnrollmentStatus.DROPPED;
    enrollment.droppedAt = new Date();
    await enrollment.save();

    return enrollment;
  }

  static async updateEnrollmentStatus(
    universityId: string,
    enrollmentId: string,
    status: EnrollmentStatus
  ): Promise<IEnrollment> {
    const enrollment = await Enrollment.findOne({
      _id: new Types.ObjectId(enrollmentId),
      universityId: new Types.ObjectId(universityId),
    });

    if (!enrollment) {
      const error: any = new Error('Enrollment record not found');
      error.statusCode = 404;
      error.code = 'ENROLLMENT_NOT_FOUND';
      throw error;
    }

    enrollment.status = status;
    if (status === EnrollmentStatus.DROPPED) {
      enrollment.droppedAt = new Date();
    } else if (status === EnrollmentStatus.COMPLETED) {
      enrollment.completedAt = new Date();
    }

    await enrollment.save();
    return enrollment;
  }
}
