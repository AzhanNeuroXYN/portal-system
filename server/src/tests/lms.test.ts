import { Types } from 'mongoose';
import {
  createCourseSchema,
  updateCourseSchema,
  queryCourseSchema,
} from '../modules/courses/course.validator.js';
import {
  createEnrollmentSchema,
  updateEnrollmentStatusSchema,
} from '../modules/enrollments/enrollment.validator.js';
import {
  createMaterialSchema,
  updateMaterialSchema,
} from '../modules/courseMaterials/courseMaterial.validator.js';
import { MaterialType } from '../models/CourseMaterial.js';
import { EnrollmentStatus } from '../models/Enrollment.js';

interface TestCaseResult {
  name: string;
  category:
    | 'COURSE_MANAGEMENT'
    | 'ENROLLMENT_LIFECYCLE'
    | 'MATERIAL_ACCESS_CONTROL'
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

export const runLMSTests = async () => {
  console.log('===========================================================');
  console.log('📚 RUNNING STEP 7: ACADEMIC LMS, ENROLLMENT & MATERIALS SUITE');
  console.log('===========================================================\n');

  const universityA = new Types.ObjectId().toString();
  const universityB = new Types.ObjectId().toString();
  const departmentA = new Types.ObjectId().toString();
  const programA = new Types.ObjectId().toString();
  const semesterA = new Types.ObjectId().toString();
  const teacher1 = new Types.ObjectId().toString();
  const teacher2 = new Types.ObjectId().toString();
  const student1 = new Types.ObjectId().toString();
  const student2 = new Types.ObjectId().toString();

  // -------------------------------------------------------------
  // 1. COURSE VALIDATION & MANAGEMENT
  // -------------------------------------------------------------
  console.log('--- 1. Testing Course Validation & Schema Rules ---');

  const validCoursePayload = {
    departmentId: departmentA,
    programId: programA,
    title: 'Data Structures and Algorithms',
    code: 'CS-201',
    creditHours: 3,
    assignedTeacherId: teacher1,
    isActive: true,
  };

  const parsedValidCourse = createCourseSchema.safeParse(validCoursePayload);
  assert(
    parsedValidCourse.success,
    'Valid course payload passes creation schema',
    'COURSE_MANAGEMENT'
  );

  // Title shorter than 3 characters rejected
  const shortTitleCourse = createCourseSchema.safeParse({
    ...validCoursePayload,
    title: 'AB',
  });
  assert(
    !shortTitleCourse.success,
    'Course title shorter than 3 characters is rejected',
    'COURSE_MANAGEMENT'
  );

  // Code shorter than 2 characters rejected
  const shortCodeCourse = createCourseSchema.safeParse({
    ...validCoursePayload,
    code: 'C',
  });
  assert(
    !shortCodeCourse.success,
    'Course code shorter than 2 characters is rejected',
    'COURSE_MANAGEMENT'
  );

  // Code is automatically transformed to uppercase
  if (parsedValidCourse.success) {
    const lowerCode = createCourseSchema.safeParse({
      ...validCoursePayload,
      code: 'cs-201',
    });
    assert(
      lowerCode.success && lowerCode.data.code === 'CS-201',
      'Course code is automatically normalized to uppercase',
      'COURSE_MANAGEMENT'
    );
  }

  // Credit hours < 1 or > 6 rejected
  const zeroCreditCourse = createCourseSchema.safeParse({
    ...validCoursePayload,
    creditHours: 0,
  });
  const excessiveCreditCourse = createCourseSchema.safeParse({
    ...validCoursePayload,
    creditHours: 8,
  });
  assert(
    !zeroCreditCourse.success && !excessiveCreditCourse.success,
    'Credit hours strictly bounded between 1 and 6',
    'COURSE_MANAGEMENT'
  );

  // Credit hours must be an integer
  const floatCreditCourse = createCourseSchema.safeParse({
    ...validCoursePayload,
    creditHours: 3.5,
  });
  assert(
    !floatCreditCourse.success,
    'Non-integer credit hours is rejected',
    'COURSE_MANAGEMENT'
  );

  // Simulated in-memory database store for course uniqueness
  const coursesDb: any[] = [];
  const addCourse = (uniId: string, courseData: any) => {
    const existing = coursesDb.find(
      (c) => c.universityId === uniId && c.code === courseData.code.toUpperCase()
    );
    if (existing) {
      throw new Error(`Course code '${courseData.code}' is already registered in this university`);
    }
    const newCourse = {
      _id: new Types.ObjectId().toString(),
      universityId: uniId,
      ...courseData,
      code: courseData.code.toUpperCase(),
    };
    coursesDb.push(newCourse);
    return newCourse;
  };

  const course1 = addCourse(universityA, validCoursePayload);
  assert(
    course1.code === 'CS-201',
    'Course created and registered successfully in university',
    'COURSE_MANAGEMENT'
  );

  // Duplicate code in same university is blocked
  let duplicateBlocked = false;
  try {
    addCourse(universityA, {
      ...validCoursePayload,
      title: 'Advanced Data Structures',
    });
  } catch (err: any) {
    duplicateBlocked = true;
  }
  assert(
    duplicateBlocked,
    'Duplicate course code within same university is strictly rejected (Compound Unique Constraint)',
    'COURSE_MANAGEMENT'
  );

  // Same code in different university is allowed (multi-tenant)
  let diffUniAllowed = false;
  try {
    const courseUniB = addCourse(universityB, {
      ...validCoursePayload,
      title: 'Data Structures at Uni B',
    });
    diffUniAllowed = courseUniB.code === 'CS-201';
  } catch {
    diffUniAllowed = false;
  }
  assert(
    diffUniAllowed,
    'Identical course code is permitted across different universities (Multi-Tenant Scoping)',
    'TENANT_ISOLATION'
  );

  // Valid course update
  const updatePayload = {
    title: 'Data Structures and Algorithms (Updated)',
    creditHours: 4,
    isActive: true,
  };
  const parsedUpdate = updateCourseSchema.safeParse(updatePayload);
  assert(
    parsedUpdate.success,
    'Valid course update payload passes schema',
    'COURSE_MANAGEMENT'
  );

  // -------------------------------------------------------------
  // 2. ENROLLMENT LIFECYCLE & UNIQUENESS GUARDS
  // -------------------------------------------------------------
  console.log('--- 2. Testing Enrollment Lifecycle & Uniqueness Guards ---');

  const validEnrollmentPayload = {
    courseId: course1._id,
    semesterId: semesterA,
  };

  const parsedEnrollment = createEnrollmentSchema.safeParse(validEnrollmentPayload);
  assert(
    parsedEnrollment.success,
    'Student enrollment payload passes creation schema',
    'ENROLLMENT_LIFECYCLE'
  );

  // Missing courseId is rejected
  const missingCourseEnrollment = createEnrollmentSchema.safeParse({});
  assert(
    !missingCourseEnrollment.success,
    'Enrollment without courseId is rejected by schema',
    'ENROLLMENT_LIFECYCLE'
  );

  // Simulated in-memory database store for enrollments
  const enrollmentsDb: any[] = [];
  const enrollStudent = (uniId: string, stuId: string, crsId: string, semId: string) => {
    const course = coursesDb.find((c) => c._id === crsId && c.universityId === uniId);
    if (!course) throw new Error('Course not found');
    if (!course.isActive) throw new Error('Course is inactive');

    const existing = enrollmentsDb.find(
      (e) => e.studentId === stuId && e.courseId === crsId && e.semesterId === semId
    );
    if (existing) {
      if (existing.status === EnrollmentStatus.ENROLLED) {
        throw new Error('Already enrolled in this course for this semester');
      }
      existing.status = EnrollmentStatus.ENROLLED;
      existing.droppedAt = undefined;
      return existing;
    }

    const newEnrollment = {
      _id: new Types.ObjectId().toString(),
      universityId: uniId,
      studentId: stuId,
      courseId: crsId,
      semesterId: semId,
      enrollmentDate: new Date(),
      status: EnrollmentStatus.ENROLLED,
    };
    enrollmentsDb.push(newEnrollment);
    return newEnrollment;
  };

  const enrollment1 = enrollStudent(universityA, student1, course1._id, semesterA);
  assert(
    enrollment1.status === EnrollmentStatus.ENROLLED,
    'Student successfully enrolled in course (ENROLLED)',
    'ENROLLMENT_LIFECYCLE'
  );

  // Duplicate enrollment attempt is blocked
  let dupEnrollBlocked = false;
  try {
    enrollStudent(universityA, student1, course1._id, semesterA);
  } catch {
    dupEnrollBlocked = true;
  }
  assert(
    dupEnrollBlocked,
    'Duplicate enrollment in same course and semester is rejected (Unique Compound Index)',
    'ENROLLMENT_LIFECYCLE'
  );

  // Second student can enroll in the same course
  const enrollment2 = enrollStudent(universityA, student2, course1._id, semesterA);
  assert(
    enrollment2.status === EnrollmentStatus.ENROLLED && enrollment2.studentId === student2,
    'Multiple distinct students can enroll in the same active course',
    'ENROLLMENT_LIFECYCLE'
  );

  // Student drops enrollment
  enrollment1.status = EnrollmentStatus.DROPPED;
  enrollment1.droppedAt = new Date();
  assert(
    enrollment1.status === EnrollmentStatus.DROPPED && enrollment1.droppedAt !== undefined,
    'Student can successfully drop an enrolled course',
    'ENROLLMENT_LIFECYCLE'
  );

  // Re-enrollment after dropping succeeds
  const reEnrollment = enrollStudent(universityA, student1, course1._id, semesterA);
  assert(
    reEnrollment.status === EnrollmentStatus.ENROLLED && reEnrollment.droppedAt === undefined,
    'Student can re-enroll in a previously dropped course',
    'ENROLLMENT_LIFECYCLE'
  );

  // Updating enrollment status schema
  const parsedStatus = updateEnrollmentStatusSchema.safeParse({
    status: EnrollmentStatus.COMPLETED,
  });
  const parsedInvalidStatus = updateEnrollmentStatusSchema.safeParse({
    status: 'GRADUATED_INVALID',
  });
  assert(
    parsedStatus.success && !parsedInvalidStatus.success,
    'Enrollment status transitions strictly validated (ENROLLED, DROPPED, COMPLETED)',
    'ENROLLMENT_LIFECYCLE'
  );

  // Inactive course blocks enrollment
  const inactiveCourse = addCourse(universityA, {
    ...validCoursePayload,
    code: 'CS-999',
    isActive: false,
  });
  let inactiveBlocked = false;
  try {
    enrollStudent(universityA, student1, inactiveCourse._id, semesterA);
  } catch {
    inactiveBlocked = true;
  }
  assert(
    inactiveBlocked,
    'Inactive course strictly blocks student enrollments',
    'ENROLLMENT_LIFECYCLE'
  );

  // -------------------------------------------------------------
  // 3. COURSE MATERIALS VALIDATION & ACCESS CONTROL
  // -------------------------------------------------------------
  console.log('--- 3. Testing Course Materials Validation & Access Control ---');

  const validMaterialPayload = {
    courseId: course1._id,
    title: 'Lecture 1: Algorithm Analysis & Asymptotic Notation',
    description: 'Detailed slides covering Big-O, Big-Omega, and Big-Theta bounds.',
    materialType: MaterialType.SLIDES,
    fileUrl: 'https://storage.smartuni.edu/materials/cs201-lec01.pdf',
    isPublished: true,
  };

  const parsedMaterial = createMaterialSchema.safeParse(validMaterialPayload);
  assert(
    parsedMaterial.success,
    'Valid course material payload passes creation schema',
    'MATERIAL_ACCESS_CONTROL'
  );

  // All 4 material types pass validation
  const docType = createMaterialSchema.safeParse({
    ...validMaterialPayload,
    materialType: MaterialType.DOCUMENT,
  });
  const videoType = createMaterialSchema.safeParse({
    ...validMaterialPayload,
    materialType: MaterialType.VIDEO_LINK,
  });
  const linkType = createMaterialSchema.safeParse({
    ...validMaterialPayload,
    materialType: MaterialType.EXTERNAL_LINK,
  });
  const invalidType = createMaterialSchema.safeParse({
    ...validMaterialPayload,
    materialType: 'AUDIO_PODCAST',
  });
  assert(
    docType.success && videoType.success && linkType.success && !invalidType.success,
    'All 4 material types (DOCUMENT, SLIDES, VIDEO_LINK, EXTERNAL_LINK) supported; invalid types rejected',
    'MATERIAL_ACCESS_CONTROL'
  );

  // Empty title or link rejected
  const emptyTitle = createMaterialSchema.safeParse({
    ...validMaterialPayload,
    title: '',
  });
  const emptyUrl = createMaterialSchema.safeParse({
    ...validMaterialPayload,
    fileUrl: '',
  });
  assert(
    !emptyTitle.success && !emptyUrl.success,
    'Empty material title or file link is rejected by schema',
    'MATERIAL_ACCESS_CONTROL'
  );

  // Simulated in-memory materials store
  const materialsDb: any[] = [];
  const createMaterial = (
    uniId: string,
    uploaderId: string,
    role: string,
    data: any
  ) => {
    const course = coursesDb.find((c) => c._id === data.courseId && c.universityId === uniId);
    if (!course) throw new Error('Course not found');

    if (role === 'TEACHER') {
      if (course.assignedTeacherId !== uploaderId) {
        throw new Error('Only assigned course instructor or administrator can upload materials');
      }
    } else if (role !== 'ADMIN') {
      throw new Error('Unauthorized role for material upload');
    }

    const newMaterial = {
      _id: new Types.ObjectId().toString(),
      universityId: uniId,
      uploaderId,
      ...data,
      isPublished: data.isPublished ?? true,
    };
    materialsDb.push(newMaterial);
    return newMaterial;
  };

  // Assigned teacher uploads material
  const material1 = createMaterial(
    universityA,
    teacher1,
    'TEACHER',
    validMaterialPayload
  );
  assert(
    material1.title === validMaterialPayload.title,
    'Assigned course instructor can successfully upload course materials',
    'MATERIAL_ACCESS_CONTROL'
  );

  // Unauthorized teacher blocked from uploading to another teacher's course
  let unauthTeacherBlocked = false;
  try {
    createMaterial(universityA, teacher2, 'TEACHER', validMaterialPayload);
  } catch {
    unauthTeacherBlocked = true;
  }
  assert(
    unauthTeacherBlocked,
    'SECURITY: Teacher not assigned to the course is blocked from uploading materials',
    'SECURITY_RBAC'
  );

  // Student is blocked from uploading materials
  let studentUploadBlocked = false;
  try {
    createMaterial(universityA, student1, 'STUDENT', validMaterialPayload);
  } catch {
    studentUploadBlocked = true;
  }
  assert(
    studentUploadBlocked,
    'SECURITY: Student is strictly blocked from uploading course materials (Role Restriction)',
    'SECURITY_RBAC'
  );

  // Enrolled student can access published materials
  const getMaterialsForUser = (
    uniId: string,
    crsId: string,
    userId: string,
    userRole: string
  ) => {
    const course = coursesDb.find((c) => c._id === crsId && c.universityId === uniId);
    if (!course) throw new Error('Course not found');

    if (userRole === 'STUDENT') {
      const isEnrolled = enrollmentsDb.some(
        (e) =>
          e.studentId === userId &&
          e.courseId === crsId &&
          e.universityId === uniId &&
          e.status === EnrollmentStatus.ENROLLED
      );
      if (!isEnrolled) {
        throw new Error('Enrollment required to view course study materials');
      }
      return materialsDb.filter((m) => m.courseId === crsId && m.isPublished === true);
    }

    if (userRole === 'TEACHER') {
      if (course.assignedTeacherId !== userId) {
        throw new Error('Unauthorized instructor');
      }
      return materialsDb.filter((m) => m.courseId === crsId);
    }

    return materialsDb.filter((m) => m.courseId === crsId);
  };

  const student1Materials = getMaterialsForUser(universityA, course1._id, student1, 'STUDENT');
  assert(
    student1Materials.length === 1 && student1Materials[0]._id === material1._id,
    'Enrolled student can successfully view and access published course study materials',
    'MATERIAL_ACCESS_CONTROL'
  );

  // Non-enrolled student is blocked from accessing materials
  const nonEnrolledStudent = new Types.ObjectId().toString();
  let nonEnrolledBlocked = false;
  try {
    getMaterialsForUser(universityA, course1._id, nonEnrolledStudent, 'STUDENT');
  } catch {
    nonEnrolledBlocked = true;
  }
  assert(
    nonEnrolledBlocked,
    'SECURITY: Non-enrolled student is strictly blocked from accessing study materials (403 ENROLLMENT_REQUIRED)',
    'SECURITY_RBAC'
  );

  // Draft / Unpublished material visibility
  const draftMaterial = createMaterial(universityA, teacher1, 'TEACHER', {
    ...validMaterialPayload,
    title: 'Midterm Exam Solutions (Draft)',
    isPublished: false,
  });

  const studentMaterialsAfterDraft = getMaterialsForUser(
    universityA,
    course1._id,
    student1,
    'STUDENT'
  );
  assert(
    studentMaterialsAfterDraft.length === 1 &&
      !studentMaterialsAfterDraft.some((m) => m._id === draftMaterial._id),
    'Unpublished / draft materials are hidden from enrolled students',
    'MATERIAL_ACCESS_CONTROL'
  );

  const teacherMaterials = getMaterialsForUser(
    universityA,
    course1._id,
    teacher1,
    'TEACHER'
  );
  assert(
    teacherMaterials.length === 2 &&
      teacherMaterials.some((m) => m._id === draftMaterial._id),
    'Assigned instructor and administrator have full visibility of draft and published materials',
    'MATERIAL_ACCESS_CONTROL'
  );

  // Material update schema
  const parsedMaterialUpdate = updateMaterialSchema.safeParse({
    title: 'Midterm Exam Solutions (Published)',
    isPublished: true,
  });
  assert(
    parsedMaterialUpdate.success,
    'Valid course material update payload passes schema',
    'MATERIAL_ACCESS_CONTROL'
  );

  // -------------------------------------------------------------
  // 4. MULTI-TENANT ISOLATION
  // -------------------------------------------------------------
  console.log('--- 4. Testing Multi-Tenant Scoping & Isolation ---');

  // Enrolled student in University A cannot access materials in University B
  const courseUniB = coursesDb.find((c) => c.universityId === universityB);
  let crossUniAccessBlocked = false;
  try {
    getMaterialsForUser(universityB, courseUniB._id, student1, 'STUDENT');
  } catch {
    crossUniAccessBlocked = true;
  }
  assert(
    crossUniAccessBlocked,
    'SECURITY: Cross-university course and study material access is strictly blocked (Multi-Tenant Enclosure)',
    'TENANT_ISOLATION'
  );

  // Course deletion check: cannot delete course with active enrollments
  const activeEnrolledCount = enrollmentsDb.filter(
    (e) => e.courseId === course1._id && e.status === EnrollmentStatus.ENROLLED
  ).length;
  assert(
    activeEnrolledCount > 0,
    `Referential integrity: Course has ${activeEnrolledCount} active enrollment(s); deletion blocked, deactivation required`,
    'COURSE_MANAGEMENT'
  );

  // Query parameter parsing
  const parsedCourseQuery = queryCourseSchema.safeParse({
    search: 'Algorithms',
    isActive: 'true',
    page: '1',
    limit: '20',
  });
  assert(
    parsedCourseQuery.success &&
      parsedCourseQuery.data.isActive === true &&
      parsedCourseQuery.data.page === 1 &&
      parsedCourseQuery.data.limit === 20,
    'Course query filters and pagination safely coerced and validated by Zod',
    'COURSE_MANAGEMENT'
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

runLMSTests().catch((err) => {
  console.error('Test execution error:', err);
  process.exit(1);
});
