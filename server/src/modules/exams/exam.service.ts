import { Types } from 'mongoose';
import { Exam, IExam } from '../../models/Exam.js';
import { Course } from '../../models/Course.js';
import { Result } from '../../models/Result.js';
import { Enrollment, EnrollmentStatus } from '../../models/Enrollment.js';
import { UserRole } from '../../constants/roles.js';
import { CreateExamInput, UpdateExamInput } from './exam.validator.js';

export class ExamService {
  static async createExam(
    universityId: string,
    teacherId: string,
    role: string,
    input: CreateExamInput
  ): Promise<IExam> {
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

    if (role === UserRole.TEACHER) {
      if (!course.assignedTeacherId || course.assignedTeacherId.toString() !== teacherId) {
        const error: any = new Error(
          'Access denied. Only the assigned course instructor or administrator can schedule examinations.'
        );
        error.statusCode = 403;
        error.code = 'NOT_COURSE_INSTRUCTOR';
        throw error;
      }
    }

    const exam = await Exam.create({
      courseId: course._id,
      teacherId: new Types.ObjectId(teacherId),
      universityId: new Types.ObjectId(universityId),
      title: input.title.trim(),
      maxMarks: input.maxMarks,
      examDate: new Date(input.examDate),
      description: input.description?.trim(),
    });

    return exam;
  }

  static async getExamsByCourse(
    universityId: string,
    courseId: string,
    userId: string,
    role: string
  ): Promise<{ course: any; exams: any[] }> {
    const course = await Course.findOne({
      _id: new Types.ObjectId(courseId),
      universityId: new Types.ObjectId(universityId),
    })
      .populate('departmentId', 'name code')
      .populate('assignedTeacherId', 'firstName lastName email identifier');

    if (!course) {
      const error: any = new Error('Course not found');
      error.statusCode = 404;
      error.code = 'COURSE_NOT_FOUND';
      throw error;
    }

    if (role === UserRole.STUDENT) {
      const isEnrolled = await Enrollment.findOne({
        universityId: new Types.ObjectId(universityId),
        courseId: course._id,
        studentId: new Types.ObjectId(userId),
        status: { $in: [EnrollmentStatus.ENROLLED, EnrollmentStatus.COMPLETED] },
      });

      if (!isEnrolled) {
        const error: any = new Error('You must be enrolled in this course to view its examination schedule.');
        error.statusCode = 403;
        error.code = 'ENROLLMENT_REQUIRED';
        throw error;
      }
    } else if (role === UserRole.TEACHER) {
      const isAssigned =
        course.assignedTeacherId &&
        (typeof course.assignedTeacherId === 'object' && '_id' in (course.assignedTeacherId as any)
          ? (course.assignedTeacherId as any)._id.toString() === userId
          : course.assignedTeacherId.toString() === userId);

      if (!isAssigned) {
        const error: any = new Error('You are not authorized to view examinations for a course you do not teach.');
        error.statusCode = 403;
        error.code = 'NOT_COURSE_INSTRUCTOR';
        throw error;
      }
    }

    const exams = await Exam.find({
      courseId: course._id,
      universityId: new Types.ObjectId(universityId),
    })
      .populate('teacherId', 'firstName lastName email')
      .sort({ examDate: 1 });

    return { course: course.toJSON(), exams };
  }

  static async getExamById(universityId: string, examId: string): Promise<any> {
    const exam = await Exam.findOne({
      _id: new Types.ObjectId(examId),
      universityId: new Types.ObjectId(universityId),
    })
      .populate('courseId', 'title code creditHours assignedTeacherId')
      .populate('teacherId', 'firstName lastName email');

    if (!exam) {
      const error: any = new Error('Exam not found');
      error.statusCode = 404;
      error.code = 'EXAM_NOT_FOUND';
      throw error;
    }

    const gradedCount = await Result.countDocuments({
      examId: exam._id,
      universityId: new Types.ObjectId(universityId),
    });

    return {
      ...exam.toJSON(),
      gradedCount,
    };
  }

  static async updateExam(
    universityId: string,
    examId: string,
    teacherId: string,
    role: string,
    input: UpdateExamInput
  ): Promise<IExam> {
    const exam = await Exam.findOne({
      _id: new Types.ObjectId(examId),
      universityId: new Types.ObjectId(universityId),
    });

    if (!exam) {
      const error: any = new Error('Exam not found');
      error.statusCode = 404;
      error.code = 'EXAM_NOT_FOUND';
      throw error;
    }

    if (role === UserRole.TEACHER && exam.teacherId.toString() !== teacherId) {
      const error: any = new Error('Only the authoring instructor or administrator can update this exam.');
      error.statusCode = 403;
      error.code = 'NOT_EXAM_AUTHOR';
      throw error;
    }

    if (input.title) exam.title = input.title.trim();
    if (input.maxMarks) exam.maxMarks = input.maxMarks;
    if (input.examDate) exam.examDate = new Date(input.examDate);
    if (input.description !== undefined) exam.description = input.description.trim();

    await exam.save();
    return exam;
  }

  static async deleteExam(
    universityId: string,
    examId: string,
    teacherId: string,
    role: string
  ): Promise<void> {
    const exam = await Exam.findOne({
      _id: new Types.ObjectId(examId),
      universityId: new Types.ObjectId(universityId),
    });

    if (!exam) {
      const error: any = new Error('Exam not found');
      error.statusCode = 404;
      error.code = 'EXAM_NOT_FOUND';
      throw error;
    }

    if (role === UserRole.TEACHER && exam.teacherId.toString() !== teacherId) {
      const error: any = new Error('Only the authoring instructor or administrator can delete this exam.');
      error.statusCode = 403;
      error.code = 'NOT_EXAM_AUTHOR';
      throw error;
    }

    await Promise.all([
      Exam.deleteOne({ _id: exam._id }),
      Result.deleteMany({ examId: exam._id }),
    ]);
  }
}
