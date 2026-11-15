import { ICourse } from './lms.js';

export interface IExam {
  id: string;
  _id?: string;
  courseId: ICourse | string;
  teacherId: {
    _id: string;
    id?: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  universityId: string;
  title: string;
  maxMarks: number;
  examDate: string;
  description?: string;
  gradedCount?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface IResult {
  id: string;
  _id?: string;
  examId: string | IExam;
  studentId: {
    _id: string;
    id?: string;
    firstName: string;
    lastName: string;
    email: string;
    identifier?: string;
  };
  courseId: string;
  universityId: string;
  marksObtained: number;
  remarks?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface IGrade {
  id: string;
  _id?: string;
  studentId: {
    _id: string;
    id?: string;
    firstName: string;
    lastName: string;
    email: string;
    identifier?: string;
  };
  courseId: ICourse;
  semesterId: {
    _id: string;
    id?: string;
    name: string;
    academicYear: string;
  };
  universityId: string;
  totalMarks: number;
  gradeLetter: string;
  gpa: number;
  finalizedAt?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CourseGradeItem {
  gradeId: string;
  courseId: string;
  code: string;
  title: string;
  creditHours: number;
  totalMarks: number;
  gradeLetter: string;
  gpa: number;
  qualityPoints: number;
  finalizedAt?: string;
}

export interface SemesterTranscript {
  semester: {
    _id: string;
    name: string;
    academicYear: string;
    status: string;
    startDate?: string;
    endDate?: string;
  };
  courses: CourseGradeItem[];
  sgpa: number;
  totalCredits: number;
  earnedCredits: number;
}

export interface ITranscript {
  semesters: SemesterTranscript[];
  cgpa: number;
  totalCreditsAttempted: number;
  totalCreditsEarned: number;
  totalCoursesCompleted: number;
  academicStanding: string;
  generatedAt: string;
}

export interface CreateExamPayload {
  courseId: string;
  title: string;
  maxMarks: number;
  examDate: string;
  description?: string;
}

export interface UpdateExamPayload {
  title?: string;
  maxMarks?: number;
  examDate?: string;
  description?: string;
}

export interface SaveResultPayload {
  examId: string;
  studentId: string;
  marksObtained: number;
  remarks?: string;
}

export interface BatchSaveResultsPayload {
  examId: string;
  results: Array<{
    studentId: string;
    marksObtained: number;
    remarks?: string;
  }>;
}
