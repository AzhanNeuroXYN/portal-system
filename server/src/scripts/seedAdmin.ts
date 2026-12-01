import bcrypt from 'bcryptjs';
import { database } from '../config/database.js';
import { University } from '../models/University.js';
import { User } from '../models/User.js';
import { Department } from '../models/Department.js';
import { Program, DegreeLevel } from '../models/Program.js';
import { AcademicSemester, SemesterStatus } from '../models/AcademicSemester.js';
import { TeacherProfile } from '../models/TeacherProfile.js';
import { ResearchExpertise } from '../models/ResearchExpertise.js';
import { ResearchPublication } from '../models/ResearchPublication.js';
import { ResearchProject } from '../models/ResearchProject.js';
import { SupervisorProfile } from '../models/SupervisorProfile.js';
import { Course } from '../models/Course.js';
import { Enrollment, EnrollmentStatus } from '../models/Enrollment.js';
import { Grade } from '../models/Grade.js';
import { StudentSemesterRecord } from '../models/StudentSemesterRecord.js';
import {
  VerificationStatus,
  EmploymentType,
  ProfileVisibility,
  ProficiencyLevel,
  PublicationType,
  ProjectStatus,
} from '../constants/teacher.js';
import { UserRole, AccountStatus } from '../constants/roles.js';
import { logger } from '../utils/logger.js';

export const seedInitialAdminAndUniversity = async () => {
  logger.info('Starting secure administrative, organization, & faculty provisioning...');

  await database.connect();

  const universityName =
    process.env.INITIAL_ADMIN_UNIVERSITY_NAME ||
    'National University of Sciences & Technology';
  const universityCode = (
    process.env.INITIAL_ADMIN_UNIVERSITY_CODE || 'NUST'
  ).toUpperCase();
  const universityDomain =
    process.env.INITIAL_ADMIN_UNIVERSITY_DOMAIN || 'nust.edu.pk';

  // 1. Provision Foundational University
  let university = await University.findOne({ code: universityCode });

  if (!university) {
    university = await University.create({
      name: universityName,
      code: universityCode,
      domain: universityDomain,
      address: 'H-12, Islamabad, ICT, Pakistan',
      contactEmail: 'info@nust.edu.pk',
      phoneNumber: '+92-51-111-11-6878',
      isActive: true,
    });
    logger.info(`Provisioned Foundational University: ${university.name} (${university.code})`);
  } else {
    logger.info(`Foundational University already exists: ${university.name} (${university.code})`);
  }

  // 2. Provision Initial Administrator
  const adminEmail = (process.env.INITIAL_ADMIN_EMAIL || 'admin@nust.edu.pk').toLowerCase();
  const rawAdminPassword = process.env.INITIAL_ADMIN_PASSWORD || 'Admin@Secure2026!';
  const firstName = process.env.INITIAL_ADMIN_FIRST_NAME || 'University';
  const lastName = process.env.INITIAL_ADMIN_LAST_NAME || 'Administrator';

  let admin = await User.findOne({ email: adminEmail });

  if (admin) {
    if (!admin.isApproved) {
      admin.isApproved = true;
      await admin.save();
    }
    logger.info(`Initial admin account already provisioned for email: ${adminEmail}.`);
  } else {
    const salt = await bcrypt.genSalt(12);
    const passwordHash = await bcrypt.hash(rawAdminPassword, salt);

    admin = await User.create({
      universityId: university._id,
      email: adminEmail,
      passwordHash,
      role: UserRole.ADMIN,
      firstName,
      lastName,
      identifier: 'EMP-ADM-001',
      status: AccountStatus.ACTIVE,
      isEmailVerified: true,
      isApproved: true,
    });

    logger.info(`Securely provisioned initial administrator: ${admin.email} [Role: ${admin.role}]`);
  }

  // 3. Provision Sample Student & Teacher for verification
  const studentEmail = 'student@nust.edu.pk';
  let student = await User.findOne({ email: studentEmail });
  if (!student) {
    const salt = await bcrypt.genSalt(12);
    const passwordHash = await bcrypt.hash('Student@2026!', salt);
    student = await User.create({
      universityId: university._id,
      email: studentEmail,
      passwordHash,
      role: UserRole.STUDENT,
      firstName: 'Hamza',
      lastName: 'Tariq',
      identifier: '2022-CS-045',
      status: AccountStatus.ACTIVE,
      isEmailVerified: true,
      isApproved: true,
    });
    logger.info(`Sample student created for verification: ${studentEmail}`);
  } else if (!student.isApproved) {
    student.isApproved = true;
    await student.save();
  }

  // Also provision student@riphah.edu.pk
  const riphahStudentEmail = 'student@riphah.edu.pk';
  let riphahStudent = await User.findOne({ email: riphahStudentEmail });
  if (!riphahStudent) {
    const salt = await bcrypt.genSalt(12);
    const passwordHash = await bcrypt.hash('Student@2026!', salt);
    riphahStudent = await User.create({
      universityId: university._id,
      email: riphahStudentEmail,
      passwordHash,
      role: UserRole.STUDENT,
      firstName: 'Hamza',
      lastName: 'Tariq',
      identifier: '2022-CS-045',
      status: AccountStatus.ACTIVE,
      isEmailVerified: true,
      isApproved: true,
    });
    logger.info(`Sample Riphah student created: ${riphahStudentEmail}`);
  } else if (!riphahStudent.isApproved) {
    riphahStudent.isApproved = true;
    await riphahStudent.save();
  }

  const teacherEmail = 'teacher@nust.edu.pk';
  let teacher = await User.findOne({ email: teacherEmail });
  if (!teacher) {
    const salt = await bcrypt.genSalt(12);
    const passwordHash = await bcrypt.hash('Teacher@2026!', salt);
    teacher = await User.create({
      universityId: university._id,
      email: teacherEmail,
      passwordHash,
      role: UserRole.TEACHER,
      firstName: 'Dr. Ayesha',
      lastName: 'Malik',
      identifier: 'FAC-CS-012',
      status: AccountStatus.ACTIVE,
      isEmailVerified: true,
      isApproved: true,
    });
    logger.info(`Sample teacher created for verification: ${teacherEmail}`);
  } else if (!teacher.isApproved) {
    teacher.isApproved = true;
    await teacher.save();
  }

  // 4. Provision Step 3 Sample Departments
  const deptCS = await Department.findOneAndUpdate(
    { universityId: university._id, code: 'CS' },
    {
      universityId: university._id,
      name: 'Department of Computer Science',
      code: 'CS',
      description: 'Computing systems, algorithms, artificial intelligence, and software engineering.',
      headOfDepartment: 'Dr. Faisal Iftikhar',
      isActive: true,
    },
    { upsert: true, new: true }
  );

  const deptEE = await Department.findOneAndUpdate(
    { universityId: university._id, code: 'EE' },
    {
      universityId: university._id,
      name: 'Department of Electrical Engineering',
      code: 'EE',
      description: 'Power systems, telecommunications, embedded electronics, and signal processing.',
      headOfDepartment: 'Dr. Rizwan Ahmad',
      isActive: true,
    },
    { upsert: true, new: true }
  );

  logger.info(`Departments seeded: ${deptCS.code}, ${deptEE.code}`);

  // 5. Provision Step 3 Sample Degree Programs
  const progBSCS = await Program.findOneAndUpdate(
    { universityId: university._id, code: 'BSCS' },
    {
      universityId: university._id,
      departmentId: deptCS._id,
      name: 'Bachelor of Science in Computer Science',
      code: 'BSCS',
      degreeLevel: DegreeLevel.BS,
      durationYears: 4,
      totalSemesters: 8,
      totalCreditHours: 134,
      description: 'Flagship undergraduate program focusing on computer systems and modern software design.',
      isActive: true,
    },
    { upsert: true, new: true }
  );

  const progMSSE = await Program.findOneAndUpdate(
    { universityId: university._id, code: 'MSSE' },
    {
      universityId: university._id,
      departmentId: deptCS._id,
      name: 'Master of Science in Software Engineering',
      code: 'MSSE',
      degreeLevel: DegreeLevel.MS,
      durationYears: 2,
      totalSemesters: 4,
      totalCreditHours: 32,
      description: 'Advanced postgraduate curriculum covering software architecture and cloud engineering.',
      isActive: true,
    },
    { upsert: true, new: true }
  );

  logger.info(`Degree programs seeded: ${progBSCS.code}, ${progMSSE.code}`);

  // 6. Provision Step 3 Sample Academic Semesters (Semesters 1 to 4)
  const sem1 = await AcademicSemester.findOneAndUpdate(
    { universityId: university._id, name: 'Fall', academicYear: '2024' },
    {
      universityId: university._id,
      name: 'Fall',
      academicYear: '2024',
      semesterNumber: 1,
      startDate: new Date('2024-09-01'),
      endDate: new Date('2025-01-15'),
      registrationStartDate: new Date('2024-08-15'),
      registrationEndDate: new Date('2024-08-30'),
      status: SemesterStatus.COMPLETED,
      isActive: true,
    },
    { upsert: true, new: true }
  );

  const sem2 = await AcademicSemester.findOneAndUpdate(
    { universityId: university._id, name: 'Spring', academicYear: '2025' },
    {
      universityId: university._id,
      name: 'Spring',
      academicYear: '2025',
      semesterNumber: 2,
      startDate: new Date('2025-02-01'),
      endDate: new Date('2025-06-30'),
      registrationStartDate: new Date('2025-01-15'),
      registrationEndDate: new Date('2025-01-31'),
      status: SemesterStatus.COMPLETED,
      isActive: true,
    },
    { upsert: true, new: true }
  );

  const sem3 = await AcademicSemester.findOneAndUpdate(
    { universityId: university._id, name: 'Fall', academicYear: '2025' },
    {
      universityId: university._id,
      name: 'Fall',
      academicYear: '2025',
      semesterNumber: 3,
      startDate: new Date('2025-09-01'),
      endDate: new Date('2026-01-15'),
      registrationStartDate: new Date('2025-08-15'),
      registrationEndDate: new Date('2025-08-30'),
      status: SemesterStatus.COMPLETED,
      isActive: true,
    },
    { upsert: true, new: true }
  );

  const sem4 = await AcademicSemester.findOneAndUpdate(
    { universityId: university._id, name: 'Spring', academicYear: '2026' },
    {
      universityId: university._id,
      name: 'Spring',
      academicYear: '2026',
      semesterNumber: 4,
      startDate: new Date('2026-02-01'),
      endDate: new Date('2026-06-30'),
      registrationStartDate: new Date('2026-01-15'),
      registrationEndDate: new Date('2026-01-31'),
      status: SemesterStatus.ACTIVE,
      isActive: true,
    },
    { upsert: true, new: true }
  );

  logger.info(`Academic semesters verified (Fall 2024, Spring 2025, Fall 2025, Spring 2026).`);

  // 7. Provision Step 4 Sample Teacher Profile
  const teacherProfile = await TeacherProfile.findOneAndUpdate(
    { userId: teacher._id },
    {
      userId: teacher._id,
      universityId: university._id,
      departmentId: deptCS._id,
      designation: 'Associate Professor',
      employeeId: 'FAC-CS-012',
      professionalSummary:
        'Experienced academic researcher specializing in Artificial Intelligence, Deep Learning, and Biomedical Image Processing. Over 10 years of mentoring undergraduate and graduate research thesis projects.',
      yearsOfExperience: 11,
      employmentType: EmploymentType.FULL_TIME,
      officeLocation: 'Block B, 3rd Floor, Room 314',
      officeHours: 'Monday & Thursday 2:00 PM - 4:00 PM',
      contactEmail: 'ayesha.malik@nust.edu.pk',
      contactNumber: '+92-51-9085-2144',
      personalWebsite: 'https://faculty.nust.edu.pk/ayeshamalik',
      googleScholarUrl: 'https://scholar.google.com/citations?user=ayeshamalik',
      profileVisibility: ProfileVisibility.CAMPUS_ONLY,
      verificationStatus: VerificationStatus.VERIFIED,
      verificationNotes: 'Institutional credentials and PhD verified by Dean of Computing.',
      academicQualifications: [
        {
          degreeTitle: 'PhD in Computer Science (AI/Machine Learning)',
          institution: 'University of Oxford',
          fieldOfStudy: 'Artificial Intelligence & Neural Networks',
          graduationYear: 2015,
          country: 'United Kingdom',
        },
        {
          degreeTitle: 'MS in Software Engineering',
          institution: 'NUST School of Electrical Engineering & Computer Science',
          fieldOfStudy: 'Software Architecture',
          graduationYear: 2010,
          country: 'Pakistan',
        },
      ],
    },
    { upsert: true, new: true }
  );

  // 8. Provision Step 4 Sample Research Expertise
  await ResearchExpertise.findOneAndUpdate(
    { teacherProfileId: teacherProfile._id, expertiseName: 'Artificial Intelligence' },
    {
      universityId: university._id,
      teacherProfileId: teacherProfile._id,
      userId: teacher._id,
      expertiseName: 'Artificial Intelligence',
      category: 'Artificial Intelligence',
      description: 'Supervised and unsupervised learning architectures, attention models, and transformer pipelines.',
      proficiencyLevel: ProficiencyLevel.EXPERT,
      researchKeywords: ['deep learning', 'transformers', 'computer vision', 'neural networks'],
    },
    { upsert: true }
  );

  await ResearchExpertise.findOneAndUpdate(
    { teacherProfileId: teacherProfile._id, expertiseName: 'Biomedical Image Analysis' },
    {
      universityId: university._id,
      teacherProfileId: teacherProfile._id,
      userId: teacher._id,
      expertiseName: 'Biomedical Image Analysis',
      category: 'Bioinformatics',
      description: 'Computer-aided diagnostic classification of MRI and histopathological scan imaging.',
      proficiencyLevel: ProficiencyLevel.ADVANCED,
      researchKeywords: ['mri segmentation', 'medical imaging', 'cnn', 'healthcare ai'],
    },
    { upsert: true }
  );

  // 9. Provision Step 4 Sample Research Publication
  await ResearchPublication.findOneAndUpdate(
    { teacherProfileId: teacherProfile._id, title: 'Deep Residual Networks for Automated Tumor Segmentation in Brain MRI' },
    {
      universityId: university._id,
      teacherProfileId: teacherProfile._id,
      userId: teacher._id,
      title: 'Deep Residual Networks for Automated Tumor Segmentation in Brain MRI',
      publicationType: PublicationType.JOURNAL_ARTICLE,
      journalOrConference: 'IEEE Transactions on Medical Imaging',
      publisher: 'IEEE',
      publicationYear: 2024,
      doi: '10.1109/TMI.2024.3129845',
      publicationUrl: 'https://ieeexplore.ieee.org/document/9845214',
      authors: ['Dr. Ayesha Malik', 'Hamza Tariq', 'Prof. John Davies'],
      abstract: 'Accurate segmentation of brain tumors from magnetic resonance imaging (MRI) is vital for neurosurgical planning. We propose a hybrid 3D Residual U-Net architecture.',
      verificationStatus: VerificationStatus.VERIFIED,
      verificationNotes: 'Indexed in IEEE Xplore; Impact Factor verified.',
      verifiedBy: admin._id,
      verifiedAt: new Date(),
    },
    { upsert: true }
  );

  // 10. Provision Step 4 Sample Research Project
  await ResearchProject.findOneAndUpdate(
    { teacherProfileId: teacherProfile._id, title: 'AI-Driven Early Diagnostics for Respiratory Anomalies' },
    {
      universityId: university._id,
      teacherProfileId: teacherProfile._id,
      userId: teacher._id,
      title: 'AI-Driven Early Diagnostics for Respiratory Anomalies',
      description: 'Developing high-throughput auditory anomaly classification from clinical stethoscope telemetry.',
      researchArea: 'Healthcare Artificial Intelligence',
      role: 'Principal Investigator',
      fundingOrganization: 'National Research Program for Universities (NRPU / HEC)',
      startDate: new Date('2024-01-01'),
      endDate: new Date('2026-12-31'),
      status: ProjectStatus.ONGOING,
      projectUrl: 'https://nust.edu.pk/research/healthcare-ai-diagnostics',
      verificationStatus: VerificationStatus.VERIFIED,
      verificationNotes: 'HEC funded research grant verified.',
      verifiedBy: admin._id,
      verifiedAt: new Date(),
    },
    { upsert: true }
  );

  // 11. Provision Step 4 Sample Supervisor Profile
  await SupervisorProfile.findOneAndUpdate(
    { teacherProfileId: teacherProfile._id },
    {
      universityId: university._id,
      teacherProfileId: teacherProfile._id,
      userId: teacher._id,
      departmentId: deptCS._id,
      isAvailableForSupervision: true,
      eligibleDegreeLevels: [DegreeLevel.BS, DegreeLevel.MS, DegreeLevel.PHD],
      supervisionAreas: ['Machine Learning', 'Computer Vision', 'Medical Diagnostics', 'LLM Agent Architectures'],
      maximumSupervisionCapacity: 6,
      currentSupervisionLoad: 2,
      preferredResearchTopics: [
        'Multimodal Vision-Language Reasoning',
        'Federated Learning on Distributed Medical Records',
        'Edge AI for Wearable Health Sensors',
      ],
      supervisorStatus: VerificationStatus.VERIFIED,
      isActive: true,
    },
    { upsert: true }
  );

  logger.info(`Teacher profile, expertise, publications, projects, & supervisor settings seeded for Dr. Ayesha Malik.`);

  // 12. Provision Multi-Semester Academic Records (Courses, Enrollments & Grades) for Demo Student(s)
  logger.info('Provisioning multi-semester academic performance, courses, and finalized grades...');

  // Multi-semester curriculum definition with realistic marks & HEC grade points
  const curriculum = [
    // Semester 1 (16 Credits)
    {
      semester: sem1,
      courses: [
        { code: 'CS-101', title: 'Introduction to Computing', creditHours: 3, marks: 88, letter: 'A', gpa: 4.0 },
        { code: 'CS-111', title: 'Programming Fundamentals', creditHours: 4, marks: 82, letter: 'A-', gpa: 3.7 },
        { code: 'MT-101', title: 'Calculus & Analytical Geometry', creditHours: 3, marks: 77, letter: 'B+', gpa: 3.3 },
        { code: 'EN-101', title: 'English Composition & Comprehension', creditHours: 3, marks: 86, letter: 'A', gpa: 4.0 },
        { code: 'PH-101', title: 'Applied Physics for Computing', creditHours: 3, marks: 72, letter: 'B', gpa: 3.0 },
      ],
    },
    // Semester 2 (15 Credits)
    {
      semester: sem2,
      courses: [
        { code: 'CS-112', title: 'Object-Oriented Programming', creditHours: 4, marks: 89, letter: 'A', gpa: 4.0 },
        { code: 'CS-201', title: 'Discrete Structures', creditHours: 3, marks: 78, letter: 'B+', gpa: 3.3 },
        { code: 'MT-102', title: 'Linear Algebra', creditHours: 3, marks: 81, letter: 'A-', gpa: 3.7 },
        { code: 'HU-101', title: 'Islamic Studies & Ethics', creditHours: 2, marks: 92, letter: 'A', gpa: 4.0 },
        { code: 'EE-211', title: 'Digital Logic Design', creditHours: 3, marks: 76, letter: 'B+', gpa: 3.3 },
      ],
    },
    // Semester 3 (15 Credits)
    {
      semester: sem3,
      courses: [
        { code: 'CS-212', title: 'Data Structures & Algorithms', creditHours: 4, marks: 91, letter: 'A', gpa: 4.0 },
        { code: 'CS-221', title: 'Computer Architecture & Assembly Language', creditHours: 3, marks: 76, letter: 'B+', gpa: 3.3 },
        { code: 'MT-201', title: 'Probability & Statistics', creditHours: 3, marks: 83, letter: 'A-', gpa: 3.7 },
        { code: 'SE-201', title: 'Software Engineering Principles', creditHours: 3, marks: 87, letter: 'A', gpa: 4.0 },
        { code: 'HU-102', title: 'Pakistan Studies & Constitutional History', creditHours: 2, marks: 90, letter: 'A', gpa: 4.0 },
      ],
    },
    // Semester 4 (14 Credits)
    {
      semester: sem4,
      courses: [
        { code: 'CS-311', title: 'Database Systems', creditHours: 4, marks: 88, letter: 'A', gpa: 4.0 },
        { code: 'CS-321', title: 'Operating Systems Principles', creditHours: 4, marks: 84, letter: 'A-', gpa: 3.7 },
        { code: 'CS-331', title: 'Theory of Automata & Formal Languages', creditHours: 3, marks: 79, letter: 'B+', gpa: 3.3 },
        { code: 'CS-341', title: 'Artificial Intelligence & Intelligent Systems', creditHours: 3, marks: 94, letter: 'A', gpa: 4.0 },
      ],
    },
  ];

  const allStudents = await User.find({
    role: UserRole.STUDENT,
  });

  for (const block of curriculum) {
    const semName = block.semester.name
      ? `${block.semester.name} ${block.semester.academicYear || ''}`.trim()
      : `Semester ${block.semester.semesterNumber}`;

    let semQP = 0;
    let semCr = 0;
    let semEarned = 0;
    const semCourses = block.courses.map((c) => {
      const qp = Math.round(c.gpa * c.creditHours * 100) / 100;
      semQP += qp;
      semCr += c.creditHours;
      if (c.gpa > 0 && c.letter !== 'F') semEarned += c.creditHours;
      return {
        courseCode: c.code,
        courseTitle: c.title,
        creditHours: c.creditHours,
        marks: c.marks,
        gradeLetter: c.letter,
        gradePoints: c.gpa,
        qualityPoints: qp,
      };
    });
    const semSgpa = semCr > 0 ? Math.round((semQP / semCr) * 100) / 100 : 0.0;

    for (const std of allStudents) {
      await StudentSemesterRecord.findOneAndUpdate(
        {
          studentId: std._id,
          semesterName: semName,
        },
        {
          studentId: std._id,
          universityId: std.universityId || university._id,
          semesterName: semName,
          semesterNumber: block.semester.semesterNumber,
          academicYear: block.semester.academicYear,
          courses: semCourses,
          sgpa: semSgpa,
          totalCredits: semCr,
          semesterCredits: semCr,
          earnedCredits: semEarned,
          qualityPoints: Math.round(semQP * 100) / 100,
        },
        { upsert: true }
      );
    }

    for (const cData of block.courses) {
      // 1. Upsert Course
      const courseDoc = await Course.findOneAndUpdate(
        { universityId: university._id, code: cData.code },
        {
          universityId: university._id,
          departmentId: deptCS._id,
          programId: progBSCS._id,
          assignedTeacherId: teacher._id,
          code: cData.code,
          title: cData.title,
          creditHours: cData.creditHours,
          isActive: true,
        },
        { upsert: true, new: true }
      );

      // 2. Upsert Completed Enrollment & Finalized Grade for each student
      for (const std of allStudents) {
        await Enrollment.findOneAndUpdate(
          {
            studentId: std._id,
            courseId: courseDoc._id,
            semesterId: block.semester._id,
          },
          {
            universityId: university._id,
            studentId: std._id,
            courseId: courseDoc._id,
            semesterId: block.semester._id,
            status: EnrollmentStatus.COMPLETED,
            enrollmentDate: block.semester.startDate,
            completedAt: block.semester.endDate,
          },
          { upsert: true }
        );

        await Grade.findOneAndUpdate(
          {
            studentId: std._id,
            courseId: courseDoc._id,
          },
          {
            universityId: university._id,
            studentId: std._id,
            courseId: courseDoc._id,
            semesterId: block.semester._id,
            totalMarks: cData.marks,
            gradeLetter: cData.letter,
            gpa: cData.gpa,
            finalizedBy: teacher._id,
            finalizedAt: block.semester.endDate || new Date(),
          },
          { upsert: true }
        );
      }
    }
  }

  logger.info(`Multi-semester academic curriculum (60 credit hours, 19 courses across 4 terms) seeded for all demo students.`);
  logger.info('Administrative, organizational, and faculty directory provisioning completed successfully.');
};

// Execute if run directly from CLI
if (process.argv[1]?.includes('seedAdmin')) {
  seedInitialAdminAndUniversity()
    .then(async () => {
      await database.disconnect();
      process.exit(0);
    })
    .catch(async (error) => {
      logger.error('Error during administrative provisioning:', { error });
      await database.disconnect();
      process.exit(1);
    });
}
