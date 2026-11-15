export type DegreeLevel = 'ASSOCIATE' | 'BS' | 'MS' | 'MPHIL' | 'PHD' | 'OTHER';
export type SemesterStatus = 'UPCOMING' | 'ACTIVE' | 'COMPLETED';

export interface UniversityDetails {
  id: string;
  name: string;
  code: string;
  domain: string;
  address?: string;
  contactEmail?: string;
  phoneNumber?: string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface UniversityOrgStats {
  totalDepartments: number;
  activeDepartments: number;
  totalPrograms: number;
  activePrograms: number;
  totalSemesters: number;
  activeSemester: {
    id: string;
    name: string;
    academicYear: string;
    startDate: string;
    endDate: string;
  } | null;
}

export interface Department {
  id: string;
  _id?: string;
  universityId: string;
  name: string;
  code: string;
  description?: string;
  headOfDepartment?: string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface Program {
  id: string;
  _id?: string;
  universityId: string;
  departmentId: Department | { _id: string; id?: string; name: string; code: string; isActive?: boolean };
  name: string;
  code: string;
  degreeLevel: DegreeLevel;
  durationYears: number;
  totalSemesters: number;
  totalCreditHours: number;
  description?: string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface AcademicSemester {
  id: string;
  _id?: string;
  universityId: string;
  name: string;
  academicYear: string;
  semesterNumber?: number;
  startDate: string;
  endDate: string;
  registrationStartDate?: string;
  registrationEndDate?: string;
  status: SemesterStatus;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface PaginatedResult<T> {
  items: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
