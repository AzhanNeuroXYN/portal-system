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
  gradeId?: string;
  courseId?: string;
  code?: string;
  courseCode?: string;
  title?: string;
  courseTitle?: string;
  creditHours: number;
  totalMarks: number;
  marks?: number;
  gradeLetter: string;
  gpa: number;
  gradePoints?: number;
  qualityPoints: number;
  finalizedAt?: string;
}

export interface StudentTranscriptInfo {
  id?: string;
  name: string;
  firstName?: string;
  lastName?: string;
  email: string;
  rollNumber: string;
  identifier?: string;
  program?: string;
  department?: string;
  universityName?: string;
  universityCode?: string;
  creditsRequired?: number;
  creditsEarned?: number;
  remainingCredits?: number;
}

export interface SemesterTranscript {
  id?: string;
  _id?: string;
  semesterId?: string;
  semesterName?: string;
  semesterNumber?: number;
  academicYear?: string;
  semester?: {
    _id?: string;
    name?: string;
    academicYear?: string;
    status?: string;
    startDate?: string;
    endDate?: string;
  };
  courses: CourseGradeItem[];
  sgpa: number;
  totalCredits: number;
  semesterCredits?: number;
  earnedCredits: number;
  qualityPoints?: number;
  isCustom?: boolean;
}

export interface ITranscript {
  student?: StudentTranscriptInfo;
  semesters: SemesterTranscript[];
  cgpa: number;
  overallCgpa?: number;
  totalCreditsAttempted: number;
  totalCreditsEarned: number;
  totalEarnedCredits?: number;
  totalCoursesCompleted: number;
  creditsRequired?: number;
  remainingCredits?: number;
  academicStanding: string;
  generatedAt: string;
}

export interface SaveSemesterPayload {
  semesterId?: string;
  semesterName: string;
  semesterNumber?: number;
  academicYear?: string;
  courses: Array<{
    courseCode: string;
    courseTitle: string;
    creditHours: number;
    marks?: number;
    gradeLetter?: string;
    gradePoints?: number;
  }>;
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
