import assert from 'node:assert';
import { GradingService } from '../services/grading/grading.service.js';
import { StudentSemesterRecord } from '../models/StudentSemesterRecord.js';
import { Types } from 'mongoose';

console.log('===========================================================');
console.log('🎓 RUNNING STEP 16.2: SEMESTER PERSISTENCE & CGPA TEST SUITE');
console.log('===========================================================');

async function runTests() {
  let passed = 0;
  let total = 0;

  function test(name: string, fn: () => void) {
    total++;
    try {
      fn();
      passed++;
      console.log(`✅ PASS [SEMESTER_PERSISTENCE] ${name}`);
    } catch (err: any) {
      console.error(`❌ FAIL [SEMESTER_PERSISTENCE] ${name}`);
      console.error(err);
      process.exit(1);
    }
  }

  // Test 1: Single Semester GPA & CGPA equality
  test('Single semester results in overall CGPA equal to Semester 1 SGPA', () => {
    const sem1Courses = [
      { gpa: 4.0, creditHours: 4 }, // 16 QP
      { gpa: 3.7, creditHours: 3 }, // 11.1 QP
      { gpa: 3.0, creditHours: 3 }, // 9 QP
    ]; // Total QP = 36.1, Total Cr = 10 -> SGPA = 3.61

    const sgpaRes = GradingService.calculateSGPA(sem1Courses);
    assert.strictEqual(sgpaRes.sgpa, 3.61);

    const cgpaRes = GradingService.calculateCGPA(sem1Courses);
    assert.strictEqual(cgpaRes.cgpa, 3.61);
    assert.strictEqual(cgpaRes.cgpa, sgpaRes.sgpa);
    assert.strictEqual(cgpaRes.earnedCredits, 10);
  });

  // Test 2: Two Semesters Cumulative Calculation
  test('Two semesters accumulate quality points and recalculate overall CGPA', () => {
    const sem1Courses = [
      { gpa: 4.0, creditHours: 4 }, // 16 QP
      { gpa: 3.7, creditHours: 3 }, // 11.1 QP
      { gpa: 3.0, creditHours: 3 }, // 9 QP
    ]; // Sem 1: 36.1 QP, 10 Cr (SGPA = 3.61)

    const sem2Courses = [
      { gpa: 3.0, creditHours: 4 }, // 12 QP
      { gpa: 3.3, creditHours: 3 }, // 9.9 QP
      { gpa: 2.7, creditHours: 3 }, // 8.1 QP
    ]; // Sem 2: 30 QP, 10 Cr (SGPA = 3.00)

    const sem2Sgpa = GradingService.calculateSGPA(sem2Courses);
    assert.strictEqual(sem2Sgpa.sgpa, 3.00);

    // Cumulative across Sem 1 + Sem 2:
    // Total QP = 36.1 + 30 = 66.1
    // Total Cr = 10 + 10 = 20
    // CGPA = 66.1 / 20 = 3.305 -> 3.31
    const allCourses = [...sem1Courses, ...sem2Courses];
    const cgpaRes = GradingService.calculateCGPA(allCourses);
    assert.strictEqual(cgpaRes.cgpa, 3.31);
    assert.strictEqual(cgpaRes.totalCredits, 20);
    assert.strictEqual(cgpaRes.earnedCredits, 20);
  });

  // Test 3: Failed Course (F Grade) Handling
  test('F grade (0.00 GPA) is counted in attempted credits but excluded from earned credits', () => {
    const semCourses = [
      { gpa: 4.0, creditHours: 3 }, // 12 QP, 3 earned
      { gpa: 0.0, creditHours: 3 }, // 0 QP, 0 earned (F)
      { gpa: 3.0, creditHours: 4 }, // 12 QP, 4 earned
    ]; // Total QP = 24, Total Attempted Cr = 10, Earned Cr = 7 -> SGPA = 2.40

    const sgpaRes = GradingService.calculateSGPA(semCourses);
    assert.strictEqual(sgpaRes.sgpa, 2.40);
    assert.strictEqual(sgpaRes.totalCredits, 10);
    assert.strictEqual(sgpaRes.earnedCredits, 7);

    const cgpaRes = GradingService.calculateCGPA(semCourses);
    assert.strictEqual(cgpaRes.cgpa, 2.40);
    assert.strictEqual(cgpaRes.totalCredits, 10);
    assert.strictEqual(cgpaRes.earnedCredits, 7);
  });

  // Test 4: Schema validation for StudentSemesterRecord
  test('StudentSemesterRecord document safely validates schema types and structure', () => {
    const fakeStudentId = new Types.ObjectId();
    const fakeUniId = new Types.ObjectId();
    const record = new StudentSemesterRecord({
      studentId: fakeStudentId,
      universityId: fakeUniId,
      semesterName: 'Semester No 1 (Fall 2024)',
      semesterNumber: 1,
      courses: [
        {
          courseCode: 'CS-101',
          courseTitle: 'Introduction to Computing',
          creditHours: 3,
          marks: 88,
          gradeLetter: 'A',
          gradePoints: 4.0,
          qualityPoints: 12.0,
        },
      ],
      sgpa: 4.0,
      totalCredits: 3,
      semesterCredits: 3,
      earnedCredits: 3,
      qualityPoints: 12.0,
    });

    const err = record.validateSync();
    assert.strictEqual(err, undefined);
    assert.strictEqual(record.semesterName, 'Semester No 1 (Fall 2024)');
    assert.strictEqual(record.courses.length, 1);
    assert.strictEqual(record.sgpa, 4.0);
  });

  // Test 5: Step 16.3 Decimal Grade Points (e.g., 2.50, 2.60) in 16-credit semester yields 3.21 SGPA
  test('Custom decimal grade points (2.50, 2.60) across 16 credits calculate exact 3.21 SGPA', () => {
    const customCourses = [
      { gpa: 4.00, creditHours: 4 }, // 16.0 QP
      { gpa: 3.70, creditHours: 3 }, // 11.1 QP
      { gpa: 2.50, creditHours: 3 }, // 7.5 QP (Riphah fractional C+)
      { gpa: 3.00, creditHours: 3 }, // 9.0 QP
      { gpa: 2.60, creditHours: 3 }, // 7.8 QP (fractional grade point)
    ]; // Total QP = 51.4, Total Credits = 16 -> 51.4 / 16 = 3.2125 -> 3.21

    const totalQp = customCourses.reduce((sum, c) => sum + c.gpa * c.creditHours, 0);
    assert.strictEqual(Math.round(totalQp * 10) / 10, 51.4);

    const sgpaRes = GradingService.calculateSGPA(customCourses);
    assert.strictEqual(sgpaRes.totalCredits, 16);
    assert.strictEqual(sgpaRes.earnedCredits, 16);
    assert.strictEqual(sgpaRes.sgpa, 3.21);

    const cgpaRes = GradingService.calculateCGPA(customCourses);
    assert.strictEqual(cgpaRes.cgpa, 3.21);
    assert.strictEqual(cgpaRes.totalCredits, 16);
    assert.strictEqual(cgpaRes.earnedCredits, 16);

    // Also verify StudentSemesterRecord preserves decimal gradePoints (2.50) without validation error
    const record = new StudentSemesterRecord({
      studentId: new Types.ObjectId(),
      universityId: new Types.ObjectId(),
      semesterName: 'Semester No 3 (Fall 2025)',
      semesterNumber: 3,
      courses: [
        {
          courseCode: 'CS-205',
          courseTitle: 'Data Structures Lab',
          creditHours: 3,
          gradeLetter: 'C+',
          gradePoints: 2.5,
          qualityPoints: 7.5,
        },
      ],
      sgpa: 2.5,
      totalCredits: 3,
      semesterCredits: 3,
      earnedCredits: 3,
      qualityPoints: 7.5,
    });
    const err = record.validateSync();
    assert.strictEqual(err, undefined);
    assert.strictEqual(record.courses[0].gradePoints, 2.5);
    assert.strictEqual(record.courses[0].qualityPoints, 7.5);
  });

  console.log('===========================================================');
  console.log(`TOTAL TESTS: ${total} | PASSED: ${passed} | FAILED: ${total - passed}`);
  console.log('OVERALL RESULT: ALL TESTS PASSED');
  console.log('===========================================================');
}

runTests();
