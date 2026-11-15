import { Types } from 'mongoose';
import { Grade, IGrade } from '../../models/Grade.js';
import { Exam } from '../../models/Exam.js';
import { Result } from '../../models/Result.js';
import { Course } from '../../models/Course.js';
import { Enrollment, EnrollmentStatus } from '../../models/Enrollment.js';

export interface GradeScaleResult {
  gradeLetter: string;
  gpa: number;
}

export interface SGPAResult {
  sgpa: number;
  totalCredits: number;
  earnedCredits: number;
}

export interface CGPAResult {
  cgpa: number;
  totalCredits: number;
  earnedCredits: number;
}

export class GradingService {
  /**
   * Standard Higher Education Commission (HEC) / International Grade Conversion Scale
   */
  public static calculateCourseGrade(percentage: number): GradeScaleResult {
    const marks = Math.max(0, Math.min(100, percentage));

    if (marks >= 85) {
      return { gradeLetter: 'A', gpa: 4.0 };
    } else if (marks >= 80) {
      return { gradeLetter: 'A-', gpa: 3.7 };
    } else if (marks >= 75) {
      return { gradeLetter: 'B+', gpa: 3.3 };
    } else if (marks >= 70) {
      return { gradeLetter: 'B', gpa: 3.0 };
    } else if (marks >= 65) {
      return { gradeLetter: 'B-', gpa: 2.7 };
    } else if (marks >= 61) {
      return { gradeLetter: 'C+', gpa: 2.3 };
    } else if (marks >= 58) {
      return { gradeLetter: 'C', gpa: 2.0 };
    } else if (marks >= 55) {
      return { gradeLetter: 'C-', gpa: 1.7 };
    } else if (marks >= 50) {
      return { gradeLetter: 'D', gpa: 1.0 };
    } else {
      return { gradeLetter: 'F', gpa: 0.0 };
    }
  }

  /**
   * Calculates SGPA (Semester Grade Point Average)
   * Formula: Sum(GPA * Course Credit Hours) / Sum(Course Credit Hours)
   */
  public static calculateSGPA(courses: Array<{ gpa: number; creditHours: number }>): SGPAResult {
    if (!courses || courses.length === 0) {
      return { sgpa: 0.0, totalCredits: 0, earnedCredits: 0 };
    }

    let qualityPoints = 0;
    let totalCredits = 0;
    let earnedCredits = 0;

    for (const item of courses) {
      const credits = Number(item.creditHours) || 0;
      const gpa = Number(item.gpa) || 0;

      qualityPoints += gpa * credits;
      totalCredits += credits;
      if (gpa > 0) {
        earnedCredits += credits;
      }
    }

    if (totalCredits === 0) {
      return { sgpa: 0.0, totalCredits: 0, earnedCredits: 0 };
    }

    const rawSGPA = qualityPoints / totalCredits;
    const sgpa = Math.round(rawSGPA * 100) / 100;

    return { sgpa, totalCredits, earnedCredits };
  }

  /**
   * Calculates CGPA (Cumulative Grade Point Average) across all completed semesters
   */
  public static calculateCGPA(allCourses: Array<{ gpa: number; creditHours: number }>): CGPAResult {
    if (!allCourses || allCourses.length === 0) {
      return { cgpa: 0.0, totalCredits: 0, earnedCredits: 0 };
    }

    let totalQualityPoints = 0;
    let totalAttemptedCredits = 0;
    let totalEarnedCredits = 0;

    for (const item of allCourses) {
      const credits = Number(item.creditHours) || 0;
      const gpa = Number(item.gpa) || 0;

      totalQualityPoints += gpa * credits;
      totalAttemptedCredits += credits;
      if (gpa > 0) {
        totalEarnedCredits += credits;
      }
    }

    if (totalAttemptedCredits === 0) {
      return { cgpa: 0.0, totalCredits: 0, earnedCredits: 0 };
    }

    const rawCGPA = totalQualityPoints / totalAttemptedCredits;
    const cgpa = Math.round(rawCGPA * 100) / 100;

    return {
      cgpa,
      totalCredits: totalAttemptedCredits,
      earnedCredits: totalEarnedCredits,
    };
  }

  /**
   * Finalizes course grades: Computes total percentage per student across all course exams,
   * converts to letter grade and GPA, upserts Grade document, and updates Enrollment to COMPLETED.
   */
  public static async finalizeCourseGrades(
    universityId: string,
    courseId: string,
    instructorUserId: string,
    callerRole: string
  ): Promise<{ course: any; finalizedCount: number; grades: any[] }> {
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

    if (callerRole !== 'ADMIN') {
      if (!course.assignedTeacherId || course.assignedTeacherId.toString() !== instructorUserId) {
        const error: any = new Error(
          'Access denied. Only the assigned course instructor or administrator can finalize course grades.'
        );
        error.statusCode = 403;
        error.code = 'NOT_COURSE_INSTRUCTOR';
        throw error;
      }
    }

    const exams = await Exam.find({
      courseId: course._id,
      universityId: new Types.ObjectId(universityId),
    });

    if (exams.length === 0) {
      const error: any = new Error(
        `Cannot finalize grades for '${course.code}'. At least one examination must be created.`
      );
      error.statusCode = 400;
      error.code = 'NO_EXAMS_FOUND';
      throw error;
    }

    const totalMaxMarks = exams.reduce((acc, curr) => acc + curr.maxMarks, 0);

    // Fetch enrolled students
    const enrollments = await Enrollment.find({
      courseId: course._id,
      universityId: new Types.ObjectId(universityId),
      status: EnrollmentStatus.ENROLLED,
    });

    if (enrollments.length === 0) {
      const error: any = new Error(`No active student enrollments found for '${course.code}'.`);
      error.statusCode = 400;
      error.code = 'NO_ENROLLED_STUDENTS';
      throw error;
    }

    const finalizedGrades: IGrade[] = [];

    for (const enrollment of enrollments) {
      const studentId = enrollment.studentId;

      // Fetch all marks for this student across exams
      const results = await Result.find({
        courseId: course._id,
        studentId,
        universityId: new Types.ObjectId(universityId),
      });

      const marksSum = results.reduce((sum, r) => sum + r.marksObtained, 0);

      // Percentage calculation rounded to 1 decimal place
      const percentage =
        totalMaxMarks > 0
          ? Math.min(100, Math.round((marksSum / totalMaxMarks) * 100 * 10) / 10)
          : 0;

      const { gradeLetter, gpa } = this.calculateCourseGrade(percentage);

      const gradeDoc = await Grade.findOneAndUpdate(
        {
          studentId,
          courseId: course._id,
        },
        {
          universityId: new Types.ObjectId(universityId),
          semesterId: enrollment.semesterId,
          totalMarks: percentage,
          gradeLetter,
          gpa,
          finalizedBy: new Types.ObjectId(instructorUserId),
          finalizedAt: new Date(),
        },
        {
          upsert: true,
          new: true,
        }
      );

      finalizedGrades.push(gradeDoc);

      // Mark enrollment as COMPLETED
      enrollment.status = EnrollmentStatus.COMPLETED;
      enrollment.completedAt = new Date();
      await enrollment.save();
    }

    return {
      course: course.toJSON(),
      finalizedCount: finalizedGrades.length,
      grades: finalizedGrades,
    };
  }

  /**
   * Generates student academic transcript with semester-by-semester breakdown and cumulative CGPA.
   */
  public static async getStudentTranscript(
    universityId: string,
    studentId: string
  ): Promise<any> {
    const grades = await Grade.find({
      studentId: new Types.ObjectId(studentId),
      universityId: new Types.ObjectId(universityId),
    })
      .populate({
        path: 'courseId',
        select: 'title code creditHours departmentId programId',
        populate: [
          { path: 'departmentId', select: 'name code' },
          { path: 'programId', select: 'name code' },
        ],
      })
      .populate('semesterId', 'name academicYear status startDate endDate')
      .sort({ createdAt: 1 });

    // Group by semester
    const semesterMap = new Map<string, { semester: any; courses: any[] }>();

    const allCoursesForCGPA: Array<{ gpa: number; creditHours: number }> = [];

    for (const g of grades) {
      const sem = g.semesterId as any;
      const course = g.courseId as any;
      const semKey = sem?._id?.toString() || 'unknown';

      if (!semesterMap.has(semKey)) {
        semesterMap.set(semKey, {
          semester: sem,
          courses: [],
        });
      }

      const creditHours = course?.creditHours || 3;
      const courseItem = {
        gradeId: g._id,
        courseId: course?._id,
        code: course?.code || 'N/A',
        title: course?.title || 'Unknown Course',
        creditHours,
        totalMarks: g.totalMarks,
        gradeLetter: g.gradeLetter,
        gpa: g.gpa,
        qualityPoints: Math.round(g.gpa * creditHours * 100) / 100,
        finalizedAt: g.finalizedAt,
      };

      semesterMap.get(semKey)!.courses.push(courseItem);

      allCoursesForCGPA.push({
        gpa: g.gpa,
        creditHours,
      });
    }

    // Compute semester SGPA and summaries
    const semesters = Array.from(semesterMap.values()).map((entry) => {
      const courseStats = entry.courses.map((c) => ({
        gpa: c.gpa,
        creditHours: c.creditHours,
      }));

      const sgpaResult = this.calculateSGPA(courseStats);

      return {
        semester: entry.semester,
        courses: entry.courses,
        sgpa: sgpaResult.sgpa,
        totalCredits: sgpaResult.totalCredits,
        earnedCredits: sgpaResult.earnedCredits,
      };
    });

    const cgpaResult = this.calculateCGPA(allCoursesForCGPA);

    // Determine Academic Standing
    let academicStanding = 'Good Standing';
    if (cgpaResult.totalCredits > 0) {
      if (cgpaResult.cgpa >= 3.5) {
        academicStanding = "Dean's Honor List";
      } else if (cgpaResult.cgpa >= 3.0) {
        academicStanding = 'Good Standing';
      } else if (cgpaResult.cgpa >= 2.0) {
        academicStanding = 'Satisfactory Standing';
      } else {
        academicStanding = 'Academic Warning / Probation';
      }
    }

    return {
      semesters,
      cgpa: cgpaResult.cgpa,
      totalCreditsAttempted: cgpaResult.totalCredits,
      totalCreditsEarned: cgpaResult.earnedCredits,
      totalCoursesCompleted: allCoursesForCGPA.length,
      academicStanding,
      generatedAt: new Date(),
    };
  }
}
