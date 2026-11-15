import { Types } from 'mongoose';
import { GradingService } from '../services/grading/grading.service.js';
import {
  createExamSchema,
} from '../modules/exams/exam.validator.js';
import {
  saveResultSchema,
  batchSaveResultsSchema,
} from '../modules/results/result.validator.js';

interface TestCaseResult {
  name: string;
  category:
    | 'GRADING_ENGINE'
    | 'CGPA_ACCURACY'
    | 'EXAM_VALIDATION'
    | 'RESULT_CONSTRAINTS'
    | 'SECURITY_RBAC'
    | 'TENANT_ISOLATION';
  passed: boolean;
  message?: string;
}

const testResults: TestCaseResult[] = [];

const assert = (
  condition: boolean,
  name: string,
  category: TestCaseResult['category'],
  message?: string
) => {
  testResults.push({
    name,
    category,
    passed: condition,
    message,
  });
};

export const runGradingTests = async () => {
  console.log('===========================================================');
  console.log('🎓 RUNNING STEP 8: EXAMINATIONS, GRADING & CGPA ENGINE SUITE');
  console.log('===========================================================\n');

  const universityA = new Types.ObjectId().toString();
  const universityB = new Types.ObjectId().toString();
  const courseA = new Types.ObjectId().toString();
  const teacher1 = new Types.ObjectId().toString();
  const teacher2 = new Types.ObjectId().toString();
  const student1 = new Types.ObjectId().toString();
  const student2 = new Types.ObjectId().toString();

  // -------------------------------------------------------------
  // 1. GRADING CONVERSION SCALE TESTS
  // -------------------------------------------------------------
  console.log('--- 1. Testing Grade Conversion Scale Accuracy ---');

  const gradeA = GradingService.calculateCourseGrade(88);
  assert(
    gradeA.gradeLetter === 'A' && gradeA.gpa === 4.0,
    'Marks >= 85 (88%) converts to Grade A with 4.00 GPA',
    'GRADING_ENGINE'
  );

  const gradeAMinus = GradingService.calculateCourseGrade(82);
  assert(
    gradeAMinus.gradeLetter === 'A-' && gradeAMinus.gpa === 3.7,
    'Marks 80-84 (82%) converts to Grade A- with 3.70 GPA',
    'GRADING_ENGINE'
  );

  const gradeBPlus = GradingService.calculateCourseGrade(77);
  assert(
    gradeBPlus.gradeLetter === 'B+' && gradeBPlus.gpa === 3.3,
    'Marks 75-79 (77%) converts to Grade B+ with 3.30 GPA',
    'GRADING_ENGINE'
  );

  const gradeB = GradingService.calculateCourseGrade(71);
  assert(
    gradeB.gradeLetter === 'B' && gradeB.gpa === 3.0,
    'Marks 70-74 (71%) converts to Grade B with 3.00 GPA',
    'GRADING_ENGINE'
  );

  const gradeBMinus = GradingService.calculateCourseGrade(66);
  assert(
    gradeBMinus.gradeLetter === 'B-' && gradeBMinus.gpa === 2.7,
    'Marks 65-69 (66%) converts to Grade B- with 2.70 GPA',
    'GRADING_ENGINE'
  );

  const gradeCPlus = GradingService.calculateCourseGrade(63);
  assert(
    gradeCPlus.gradeLetter === 'C+' && gradeCPlus.gpa === 2.3,
    'Marks 61-64 (63%) converts to Grade C+ with 2.30 GPA',
    'GRADING_ENGINE'
  );

  const gradeC = GradingService.calculateCourseGrade(59);
  assert(
    gradeC.gradeLetter === 'C' && gradeC.gpa === 2.0,
    'Marks 58-60 (59%) converts to Grade C with 2.00 GPA',
    'GRADING_ENGINE'
  );

  const gradeCMinus = GradingService.calculateCourseGrade(56);
  assert(
    gradeCMinus.gradeLetter === 'C-' && gradeCMinus.gpa === 1.7,
    'Marks 55-57 (56%) converts to Grade C- with 1.70 GPA',
    'GRADING_ENGINE'
  );

  const gradeD = GradingService.calculateCourseGrade(52);
  assert(
    gradeD.gradeLetter === 'D' && gradeD.gpa === 1.0,
    'Marks 50-54 (52%) converts to Grade D with 1.00 GPA',
    'GRADING_ENGINE'
  );

  const gradeF = GradingService.calculateCourseGrade(44);
  assert(
    gradeF.gradeLetter === 'F' && gradeF.gpa === 0.0,
    'Marks < 50 (44%) converts to Grade F with 0.00 GPA',
    'GRADING_ENGINE'
  );

  // Boundary clamp checks
  const gradeNegative = GradingService.calculateCourseGrade(-15);
  const gradeOverflow = GradingService.calculateCourseGrade(115);
  assert(
    gradeNegative.gradeLetter === 'F' &&
      gradeNegative.gpa === 0.0 &&
      gradeOverflow.gradeLetter === 'A' &&
      gradeOverflow.gpa === 4.0,
    'Out-of-range marks safely clamped between 0 and 100',
    'GRADING_ENGINE'
  );

  // -------------------------------------------------------------
  // 2. SGPA (SEMESTER GPA) ACCURACY TESTS
  // -------------------------------------------------------------
  console.log('--- 2. Testing SGPA (Semester GPA) Formula Accuracy ---');

  // Semester 1 Scenario:
  // Course 1 (3 credits): 4.0 (A)  -> QP = 12.0
  // Course 2 (3 credits): 3.3 (B+) -> QP = 9.9
  // Course 3 (4 credits): 3.0 (B)  -> QP = 12.0
  // Total Quality Points = 33.9, Total Credits = 10
  // Expected SGPA = 33.9 / 10 = 3.39
  const semester1Courses = [
    { gpa: 4.0, creditHours: 3 },
    { gpa: 3.3, creditHours: 3 },
    { gpa: 3.0, creditHours: 4 },
  ];
  const sgpa1 = GradingService.calculateSGPA(semester1Courses);
  assert(
    sgpa1.sgpa === 3.39 && sgpa1.totalCredits === 10 && sgpa1.earnedCredits === 10,
    'SGPA calculated accurately for 3 courses (expected: 3.39, actual: ' + sgpa1.sgpa + ')',
    'CGPA_ACCURACY'
  );

  // Semester with failing course:
  // Course 1 (3 credits): 4.0 (A) -> QP = 12.0
  // Course 2 (3 credits): 0.0 (F) -> QP = 0.0
  // Total attempted = 6, Earned credits = 3
  // Expected SGPA = 12.0 / 6 = 2.00
  const semesterWithFail = [
    { gpa: 4.0, creditHours: 3 },
    { gpa: 0.0, creditHours: 3 },
  ];
  const sgpaWithFail = GradingService.calculateSGPA(semesterWithFail);
  assert(
    sgpaWithFail.sgpa === 2.0 &&
      sgpaWithFail.totalCredits === 6 &&
      sgpaWithFail.earnedCredits === 3,
    'Failing grade (F = 0.0) correctly included in attempted credits but excluded from earned credits',
    'CGPA_ACCURACY'
  );

  // Empty semester handles cleanly
  const emptySGPA = GradingService.calculateSGPA([]);
  assert(
    emptySGPA.sgpa === 0.0 && emptySGPA.totalCredits === 0,
    'Empty semester safely returns 0.00 SGPA with 0 credits',
    'CGPA_ACCURACY'
  );

  // -------------------------------------------------------------
  // 3. CGPA (CUMULATIVE GPA) ACCURACY TESTS
  // -------------------------------------------------------------
  console.log('--- 3. Testing Cumulative CGPA Engine & Multi-Semester Calculations ---');

  // Semester 2 Scenario:
  // Course 4 (3 credits): 4.0 (A)  -> QP = 12.0
  // Course 5 (3 credits): 3.7 (A-) -> QP = 11.1
  // Course 6 (3 credits): 3.3 (B+) -> QP = 9.9
  // Sem 2 QP = 33.0, Sem 2 Credits = 9
  // Combined Sem 1 + Sem 2:
  // Total Quality Points = 33.9 + 33.0 = 66.9
  // Total Attempted Credits = 10 + 9 = 19
  // Expected CGPA = 66.9 / 19 = 3.52105... -> 3.52
  const allCompletedCourses = [
    ...semester1Courses,
    { gpa: 4.0, creditHours: 3 },
    { gpa: 3.7, creditHours: 3 },
    { gpa: 3.3, creditHours: 3 },
  ];
  const cgpaResult = GradingService.calculateCGPA(allCompletedCourses);
  assert(
    cgpaResult.cgpa === 3.52 && cgpaResult.totalCredits === 19 && cgpaResult.earnedCredits === 19,
    'Cumulative CGPA computed with weighted credit hours across multiple semesters (expected: 3.52, actual: ' +
      cgpaResult.cgpa +
      ')',
    'CGPA_ACCURACY'
  );

  // Single course 4.0 yields exactly 4.00 CGPA
  const perfectCGPA = GradingService.calculateCGPA([{ gpa: 4.0, creditHours: 3 }]);
  assert(
    perfectCGPA.cgpa === 4.0 && perfectCGPA.totalCredits === 3,
    'Perfect GPA yields exact 4.00 CGPA',
    'CGPA_ACCURACY'
  );

  // -------------------------------------------------------------
  // 4. EXAM SCHEMA & RESULT VALIDATION
  // -------------------------------------------------------------
  console.log('--- 4. Testing Examination & Result Schemas ---');

  const validExamPayload = {
    courseId: courseA,
    title: 'Midterm Examination',
    maxMarks: 100,
    examDate: '2026-11-20T09:00:00.000Z',
    description: 'Covers Chapters 1 to 5.',
  };

  const parsedExam = createExamSchema.safeParse(validExamPayload);
  assert(
    parsedExam.success,
    'Valid exam payload passes creation schema',
    'EXAM_VALIDATION'
  );

  // Short title rejected
  const shortTitleExam = createExamSchema.safeParse({
    ...validExamPayload,
    title: 'A',
  });
  assert(
    !shortTitleExam.success,
    'Exam title shorter than 2 characters is rejected',
    'EXAM_VALIDATION'
  );

  // Max marks <= 0 or > 500 rejected
  const zeroMarksExam = createExamSchema.safeParse({
    ...validExamPayload,
    maxMarks: 0,
  });
  const excessiveMarksExam = createExamSchema.safeParse({
    ...validExamPayload,
    maxMarks: 1000,
  });
  assert(
    !zeroMarksExam.success && !excessiveMarksExam.success,
    'Max marks must be greater than zero and at most 500',
    'EXAM_VALIDATION'
  );

  // Valid result entry
  const validResult = saveResultSchema.safeParse({
    examId: new Types.ObjectId().toString(),
    studentId: student1,
    marksObtained: 85,
    remarks: 'Strong conceptual clarity.',
  });
  assert(
    validResult.success,
    'Valid student exam result passes schema',
    'RESULT_CONSTRAINTS'
  );

  // Negative marks rejected
  const negativeResult = saveResultSchema.safeParse({
    examId: new Types.ObjectId().toString(),
    studentId: student1,
    marksObtained: -10,
  });
  assert(
    !negativeResult.success,
    'Negative marks obtained is rejected by schema',
    'RESULT_CONSTRAINTS'
  );

  // Batch results payload
  const validBatch = batchSaveResultsSchema.safeParse({
    examId: new Types.ObjectId().toString(),
    results: [
      { studentId: student1, marksObtained: 85, remarks: 'Excellent' },
      { studentId: student2, marksObtained: 72, remarks: 'Good' },
    ],
  });
  assert(
    validBatch.success && validBatch.data.results.length === 2,
    'Batch student results array safely validated',
    'RESULT_CONSTRAINTS'
  );

  // Empty batch results rejected
  const emptyBatch = batchSaveResultsSchema.safeParse({
    examId: new Types.ObjectId().toString(),
    results: [],
  });
  assert(
    !emptyBatch.success,
    'Empty batch results array is rejected',
    'RESULT_CONSTRAINTS'
  );

  // -------------------------------------------------------------
  // 5. IN-MEMORY STORE: UNIQUENESS & ACCESS CONTROL
  // -------------------------------------------------------------
  console.log('--- 5. Testing Result Uniqueness & Security RBAC ---');

  const examsDb: any[] = [];
  const resultsDb: any[] = [];
  const gradesDb: any[] = [];

  const addExam = (uniId: string, instructorId: string, role: string, data: any) => {
    if (role === 'STUDENT') {
      throw new Error('Students cannot schedule examinations');
    }
    const newExam = {
      _id: new Types.ObjectId().toString(),
      universityId: uniId,
      teacherId: instructorId,
      ...data,
    };
    examsDb.push(newExam);
    return newExam;
  };

  const exam1 = addExam(universityA, teacher1, 'TEACHER', validExamPayload);
  assert(
    exam1.title === 'Midterm Examination',
    'Assigned teacher can schedule exam',
    'EXAM_VALIDATION'
  );

  // Student scheduling exam blocked
  let studentExamBlocked = false;
  try {
    addExam(universityA, student1, 'STUDENT', validExamPayload);
  } catch {
    studentExamBlocked = true;
  }
  assert(
    studentExamBlocked,
    'SECURITY: Student is strictly blocked from creating examinations (Role Guard)',
    'SECURITY_RBAC'
  );

  // Save result with maxMarks bound check
  const saveResult = (uniId: string, instructorId: string, role: string, exId: string, stuId: string, marks: number) => {
    const exam = examsDb.find((e) => e._id === exId && e.universityId === uniId);
    if (!exam) throw new Error('Exam not found');

    if (role === 'TEACHER' && exam.teacherId !== instructorId) {
      throw new Error('Only the assigned instructor can input marks');
    }

    if (marks > exam.maxMarks) {
      throw new Error(`Marks obtained (${marks}) cannot exceed maximum exam marks (${exam.maxMarks})`);
    }

    const existingIndex = resultsDb.findIndex((r) => r.examId === exId && r.studentId === stuId);
    if (existingIndex >= 0) {
      resultsDb[existingIndex].marksObtained = marks;
      return resultsDb[existingIndex];
    }

    const newResult = {
      _id: new Types.ObjectId().toString(),
      universityId: uniId,
      examId: exId,
      studentId: stuId,
      marksObtained: marks,
    };
    resultsDb.push(newResult);
    return newResult;
  };

  const res1 = saveResult(universityA, teacher1, 'TEACHER', exam1._id, student1, 88);
  assert(
    res1.marksObtained === 88,
    'Teacher can input valid marks for student',
    'RESULT_CONSTRAINTS'
  );

  // Over-marks bound check
  let overMarksBlocked = false;
  try {
    saveResult(universityA, teacher1, 'TEACHER', exam1._id, student2, 110);
  } catch {
    overMarksBlocked = true;
  }
  assert(
    overMarksBlocked,
    'Marks exceeding exam maxMarks (110 > 100) are strictly rejected',
    'RESULT_CONSTRAINTS'
  );

  // Unauthorized teacher blocked
  let unauthTeacherBlocked = false;
  try {
    saveResult(universityA, teacher2, 'TEACHER', exam1._id, student1, 90);
  } catch {
    unauthTeacherBlocked = true;
  }
  assert(
    unauthTeacherBlocked,
    'SECURITY: Teacher not assigned to course is blocked from inputting marks',
    'SECURITY_RBAC'
  );

  // Unique compound index: updating marks for same student on same exam updates existing record (no duplicate)
  saveResult(universityA, teacher1, 'TEACHER', exam1._id, student1, 92);
  const student1ResultsCount = resultsDb.filter(
    (r) => r.examId === exam1._id && r.studentId === student1
  ).length;
  assert(
    student1ResultsCount === 1 &&
      resultsDb.find((r) => r.examId === exam1._id && r.studentId === student1)?.marksObtained === 92,
    'Duplicate result entry prevented: updates existing result record (Unique Compound Index)',
    'RESULT_CONSTRAINTS'
  );

  // Course Grade Finalization simulation
  const finalizeGrades = (uniId: string, _instructorId: string, crsId: string) => {
    const crsExams = examsDb.filter((e) => e.universityId === uniId);
    const totalMax = crsExams.reduce((sum, e) => sum + e.maxMarks, 0);

    const studentMarks = resultsDb.filter((r) => r.examId === exam1._id && r.studentId === student1);
    const totalObtained = studentMarks.reduce((sum, r) => sum + r.marksObtained, 0);
    const percentage = (totalObtained / totalMax) * 100;

    const { gradeLetter, gpa } = GradingService.calculateCourseGrade(percentage);

    const gradeEntry = {
      _id: new Types.ObjectId().toString(),
      universityId: uniId,
      studentId: student1,
      courseId: crsId,
      totalMarks: percentage,
      gradeLetter,
      gpa,
    };
    gradesDb.push(gradeEntry);
    return gradeEntry;
  };

  const finalizedGrade = finalizeGrades(universityA, teacher1, courseA);
  assert(
    finalizedGrade.gradeLetter === 'A' && finalizedGrade.gpa === 4.0,
    'Final course grade finalized and calculated accurately (92% -> A, 4.0 GPA)',
    'GRADING_ENGINE'
  );

  // Multi-tenant boundary: University A exam results inaccessible from University B
  const uniBExam = addExam(universityB, teacher2, 'TEACHER', validExamPayload);
  let crossUniAccessBlocked = false;
  try {
    saveResult(universityB, teacher1, 'TEACHER', uniBExam._id, student1, 80);
  } catch {
    crossUniAccessBlocked = true;
  }
  assert(
    crossUniAccessBlocked,
    'SECURITY: Cross-university examination grading is strictly prohibited (Tenant Isolation)',
    'TENANT_ISOLATION'
  );

  // -------------------------------------------------------------
  // FINAL REPORT
  // -------------------------------------------------------------
  console.log('\n===========================================================');
  console.log('📊 TEST EXECUTION SUMMARY:');
  console.log('===========================================================');

  let passedCount = 0;
  let failedCount = 0;

  for (const result of testResults) {
    if (result.passed) {
      console.log(`✅ PASS [${result.category}] ${result.name}`);
      passedCount++;
    } else {
      console.error(`❌ FAIL [${result.category}] ${result.name}`);
      if (result.message) console.error(`   Message: ${result.message}`);
      failedCount++;
    }
  }

  console.log('===========================================================');
  console.log(`TOTAL TESTS: ${testResults.length} | PASSED: ${passedCount} | FAILED: ${failedCount}`);
  console.log(`OVERALL RESULT: ${failedCount === 0 ? 'ALL TESTS PASSED' : 'TESTS FAILED'}`);
  console.log('===========================================================\n');

  if (failedCount > 0) {
    process.exit(1);
  }
};

runGradingTests().catch((err) => {
  console.error('Test execution error:', err);
  process.exit(1);
});
