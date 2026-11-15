export type EmploymentType = 'FULL_TIME' | 'PART_TIME' | 'INTERNSHIP' | 'CONTRACT';

export interface IAlumniProfile {
  _id: string;
  studentId: {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
    identifier?: string;
  } | string;
  universityId: string;
  graduationYear: number;
  degreeCompleted: string;
  currentCompany: string;
  currentRole: string;
  linkedInUrl?: string;
  isPublic: boolean;
  bio?: string;
  skills: string[];
  createdAt: string;
  updatedAt: string;
}

export interface IJobPosting {
  _id: string;
  postedBy: {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
    role: string;
  } | string;
  universityId: string;
  title: string;
  company: string;
  location: string;
  employmentType: EmploymentType;
  description: string;
  requirements: string[];
  salaryRange?: string;
  applicationUrl: string;
  isActive: boolean;
  expiresAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface UpsertAlumniProfilePayload {
  graduationYear: number;
  degreeCompleted: string;
  currentCompany: string;
  currentRole: string;
  linkedInUrl?: string;
  isPublic?: boolean;
  bio?: string;
  skills?: string[];
}

export interface CreateJobPostingPayload {
  title: string;
  company: string;
  location: string;
  employmentType: EmploymentType;
  description: string;
  requirements?: string[];
  salaryRange?: string;
  applicationUrl: string;
  expiresAt: string;
}

export interface QueryAlumniParams {
  graduationYear?: number;
  company?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export interface QueryJobsParams {
  employmentType?: EmploymentType;
  company?: string;
  location?: string;
  search?: string;
  isActive?: boolean;
  page?: number;
  limit?: number;
}

export interface AlumniListResponse {
  alumni: IAlumniProfile[];
  total: number;
  page: number;
  totalPages: number;
}

export interface JobsListResponse {
  jobs: IJobPosting[];
  total: number;
  page: number;
  totalPages: number;
}
