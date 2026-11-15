import { Types } from 'mongoose';
import { Result, IResult } from '../../models/Result.js';
import { Exam } from '../../models/Exam.js';
import { Course } from '../../models/Course.js';
import { Enrollment, EnrollmentStatus } from '../../models/Enrollment.js';
import { UserRole } from '../../constants/roles.js';
import { SaveResultInput, BatchSaveResultsInput } from './result.validator.js';

export class ResultService {
  static async saveResult(
    universityId: string,
    teacherId: string,
    role: string,
    input: SaveResultInput
  ): Promise<IResult> {
    const exam = await Exam.findOne({
      _id: new Types.ObjectId(input.examId),
      universityId: new Types.ObjectId(universityId),
    });

    if (!exam) {
      const error: any = new Error('Exam not found');
      error.statusCode = 404;
      error.code = 'EXAM_NOT_FOUND';
      throw error;
    }

    const course = await Course.findById(exam.courseId);
    if (!course) {
      const error: any = new Error('Course not found');
      error.statusCode = 404;
      error.code = 'COURSE_NOT_FOUND';
      throw error;
    }

    if (role === UserRole.TEACHER) {
      if (!course.assignedTeacherId || course.assignedTeacherId.toString() !== teacherId) {
        const error: any = new Error(
          'Access denied. Only the assigned course instructor or administrator can grade this examination.'
        );
        error.statusCode = 403;
        error.code = 'NOT_COURSE_INSTRUCTOR';
        throw error;
      }
    }

    if (input.marksObtained > exam.maxMarks) {
      const error: any = new Error(
        `Marks obtained (${input.marksObtained}) cannot exceed maximum exam marks (${exam.maxMarks}).`
      );
      error.statusCode = 400;
      error.code = 'MARKS_EXCEED_MAX';
      throw error;
    }

    // Verify student enrollment
    const isEnrolled = await Enrollment.findOne({
      universityId: new Types.ObjectId(universityId),
      courseId: course._id,
      studentId: new Types.ObjectId(input.studentId),
      status: { $in: [EnrollmentStatus.ENROLLED, EnrollmentStatus.COMPLETED] },
    });

    if (!isEnrolled) {
      const error: any = new Error('Student is not enrolled in this course.');
      error.statusCode = 400;
      error.code = 'STUDENT_NOT_ENROLLED';
      throw error;
    }

    const result = await Result.findOneAndUpdate(
      {
        examId: exam._id,
        studentId: new Types.ObjectId(input.studentId),
      },
      {
        courseId: course._id,
        universityId: new Types.ObjectId(universityId),
        marksObtained: input.marksObtained,
        remarks: input.remarks?.trim(),
      },
      {
        upsert: true,
        new: true,
      }
    );

    return result;
  }

  static async batchSaveResults(
    universityId: string,
    teacherId: string,
    role: string,
    input: BatchSaveResultsInput
  ): Promise<{ savedCount: number; results: IResult[] }> {
    const exam = await Exam.findOne({
      _id: new Types.ObjectId(input.examId),
      universityId: new Types.ObjectId(universityId),
    });

    if (!exam) {
      const error: any = new Error('Exam not found');
      error.statusCode = 404;
      error.code = 'EXAM_NOT_FOUND';
      throw error;
    }

    const course = await Course.findById(exam.courseId);
    if (!course) {
      const error: any = new Error('Course not found');
      error.statusCode = 404;
      error.code = 'COURSE_NOT_FOUND';
      throw error;
    }

    if (role === UserRole.TEACHER) {
      if (!course.assignedTeacherId || course.assignedTeacherId.toString() !== teacherId) {
        const error: any = new Error(
          'Access denied. Only the assigned course instructor or administrator can grade this examination.'
        );
        error.statusCode = 403;
        error.code = 'NOT_COURSE_INSTRUCTOR';
        throw error;
      }
    }

    const savedResults: IResult[] = [];

    for (const item of input.results) {
      if (item.marksObtained > exam.maxMarks) {
        const error: any = new Error(
          `Marks obtained (${item.marksObtained}) for student cannot exceed maximum exam marks (${exam.maxMarks}).`
        );
        error.statusCode = 400;
        error.code = 'MARKS_EXCEED_MAX';
        throw error;
      }

      const result = await Result.findOneAndUpdate(
        {
          examId: exam._id,
          studentId: new Types.ObjectId(item.studentId),
        },
        {
          courseId: course._id,
          universityId: new Types.ObjectId(universityId),
          marksObtained: item.marksObtained,
          remarks: item.remarks?.trim(),
        },
        {
          upsert: true,
          new: true,
        }
      );

      savedResults.push(result);
    }

    return {
      savedCount: savedResults.length,
      results: savedResults,
    };
  }

  static async getResultsByExam(
    universityId: string,
    examId: string,
    callerUserId: string,
    callerRole: string
  ): Promise<{ exam: any; results: any[]; enrolledStudents: any[] }> {
    const exam = await Exam.findOne({
      _id: new Types.ObjectId(examId),
      universityId: new Types.ObjectId(universityId),
    }).populate('courseId', 'title code creditHours assignedTeacherId');

    if (!exam) {
      const error: any = new Error('Exam not found');
      error.statusCode = 404;
      error.code = 'EXAM_NOT_FOUND';
      throw error;
    }

    const course = exam.courseId as any;

    if (callerRole === UserRole.TEACHER) {
      if (course?.assignedTeacherId?.toString() !== callerUserId) {
        const error: any = new Error('You are not authorized to view results for this course.');
        error.statusCode = 403;
        error.code = 'NOT_COURSE_INSTRUCTOR';
        throw error;
      }
    }

    const [results, enrollments] = await Promise.all([
      Result.find({
        examId: exam._id,
        universityId: new Types.ObjectId(universityId),
      }).populate('studentId', 'firstName lastName email identifier'),
      Enrollment.find({
        courseId: course._id,
        universityId: new Types.ObjectId(universityId),
        status: { $in: [EnrollmentStatus.ENROLLED, EnrollmentStatus.COMPLETED] },
      }).populate('studentId', 'firstName lastName email identifier'),
    ]);

    return {
      exam: exam.toJSON(),
      results,
      enrolledStudents: enrollments.map((e) => e.studentId),
    };
  }

  static async getMyResults(universityId: string, studentId: string): Promise<any[]> {
    const results = await Result.find({
      studentId: new Types.ObjectId(studentId),
      universityId: new Types.ObjectId(universityId),
    })
      .populate('examId', 'title maxMarks examDate description')
      .populate({
        path: 'courseId',
        select: 'title code creditHours departmentId assignedTeacherId',
        populate: [{ path: 'assignedTeacherId', select: 'firstName lastName email' }],
      })
      .sort({ createdAt: -1 });

    return results;
  }
}
