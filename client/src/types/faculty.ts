import { DegreeLevel } from './organization.js';

export type VerificationStatus = 'PENDING' | 'VERIFIED' | 'REJECTED';
export type EmploymentType = 'FULL_TIME' | 'PART_TIME' | 'VISITING' | 'ADJUNCT' | 'CONTRACT';
export type ProfileVisibility = 'PUBLIC' | 'CAMPUS_ONLY' | 'PRIVATE';
export type ProficiencyLevel = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | 'EXPERT';
export type PublicationType =
  | 'JOURNAL_ARTICLE'
  | 'CONFERENCE_PAPER'
  | 'BOOK'
  | 'BOOK_CHAPTER'
  | 'REVIEW_ARTICLE'
  | 'OTHER';
export type ProjectStatus = 'ONGOING' | 'COMPLETED' | 'CANCELLED';

export interface AcademicQualification {
  degreeTitle: string;
  institution: string;
  fieldOfStudy: string;
  graduationYear: number;
  country?: string;
}

export interface TeacherProfile {
  id: string;
  _id?: string;
  userId: string | { _id: string; id?: string; firstName: string; lastName: string; email: string; identifier?: string };
  universityId: string;
  departmentId: string | { _id: string; id?: string; name: string; code: string; isActive?: boolean };
  designation: string;
  employeeId: string;
  profilePhoto?: string;
  professionalSummary?: string;
  academicQualifications: AcademicQualification[];
  yearsOfExperience?: number;
  employmentType: EmploymentType;
  officeLocation?: string;
  officeHours?: string;
  contactEmail: string;
  contactNumber?: string;
  personalWebsite?: string;
  linkedInUrl?: string;
  googleScholarUrl?: string;
  orcidId?: string;
  profileVisibility: ProfileVisibility;
  verificationStatus: VerificationStatus;
  verificationNotes?: string;
  verifiedBy?: string | { _id: string; firstName: string; lastName: string };
  verifiedAt?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ResearchExpertise {
  id: string;
  _id?: string;
  universityId: string;
  teacherProfileId: string;
  userId: string | { _id: string; firstName: string; lastName: string; email: string };
  expertiseName: string;
  category: string;
  description?: string;
  proficiencyLevel: ProficiencyLevel;
  researchKeywords: string[];
  createdAt?: string;
  updatedAt?: string;
}

export interface ResearchPublication {
  id: string;
  _id?: string;
  universityId: string;
  teacherProfileId: string | { _id: string; designation: string; employeeId: string };
  userId: string | { _id: string; firstName: string; lastName: string; email: string };
  title: string;
  publicationType: PublicationType;
  journalOrConference: string;
  publisher?: string;
  publicationYear: number;
  doi?: string;
  publicationUrl?: string;
  authors: string[];
  abstract?: string;
  verificationStatus: VerificationStatus;
  verificationNotes?: string;
  verifiedBy?: string;
  verifiedAt?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ResearchProject {
  id: string;
  _id?: string;
  universityId: string;
  teacherProfileId: string | { _id: string; designation: string; employeeId: string };
  userId: string | { _id: string; firstName: string; lastName: string; email: string };
  title: string;
  description: string;
  researchArea: string;
  role: string;
  fundingOrganization?: string;
  startDate: string;
  endDate?: string;
  status: ProjectStatus;
  projectUrl?: string;
  verificationStatus: VerificationStatus;
  verificationNotes?: string;
  verifiedBy?: string;
  verifiedAt?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface SupervisorProfile {
  id: string;
  _id?: string;
  universityId: string;
  teacherProfileId: TeacherProfile;
  userId: { _id: string; id?: string; firstName: string; lastName: string; email: string; identifier?: string };
  departmentId: { _id: string; id?: string; name: string; code: string };
  isAvailableForSupervision: boolean;
  eligibleDegreeLevels: DegreeLevel[];
  supervisionAreas: string[];
  maximumSupervisionCapacity: number;
  currentSupervisionLoad: number;
  availableSlots?: number;
  verifiedPublicationsCount?: number;
  expertise?: Array<{ expertiseName: string; category: string; proficiencyLevel: ProficiencyLevel }>;
  preferredResearchTopics: string[];
  supervisorStatus: VerificationStatus;
  isActive: boolean;
  verificationNotes?: string;
  verifiedBy?: string;
  verifiedAt?: string;
  createdAt?: string;
  updatedAt?: string;
}
