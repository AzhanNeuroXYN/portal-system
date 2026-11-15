export type MaterialType = 'DOCUMENT' | 'SLIDES' | 'VIDEO_LINK' | 'EXTERNAL_LINK';
export type EnrollmentStatus = 'ENROLLED' | 'DROPPED' | 'COMPLETED';

export interface ICourse {
  id: string;
  _id?: string;
  universityId: string;
  departmentId: {
    _id: string;
    id?: string;
    name: string;
    code: string;
  };
  programId: {
    _id: string;
    id?: string;
    name: string;
    code: string;
    degreeLevel?: string;
  };
  title: string;
  code: string;
  creditHours: number;
  assignedTeacherId?: {
    _id: string;
    id?: string;
    firstName: string;
    lastName: string;
    email: string;
    identifier?: string;
  };
  isActive: boolean;
  enrolledCount?: number;
  enrollmentCount?: number;
  materialCount?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface IEnrollment {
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
    status: string;
  };
  universityId: string;
  enrollmentDate: string;
  status: EnrollmentStatus;
  droppedAt?: string;
  completedAt?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ICourseMaterial {
  id: string;
  _id?: string;
  courseId: string;
  uploaderId: {
    _id: string;
    id?: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  universityId: string;
  title: string;
  description?: string;
  materialType: MaterialType;
  fileUrl: string;
  isPublished: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface CreateCoursePayload {
  departmentId: string;
  programId: string;
  title: string;
  code: string;
  creditHours: number;
  assignedTeacherId?: string;
  isActive?: boolean;
}

export interface UpdateCoursePayload {
  departmentId?: string;
  programId?: string;
  title?: string;
  code?: string;
  creditHours?: number;
  assignedTeacherId?: string | null;
  isActive?: boolean;
}

export interface CreateEnrollmentPayload {
  courseId: string;
  semesterId?: string;
}

export interface CreateMaterialPayload {
  courseId: string;
  title: string;
  description?: string;
  materialType: MaterialType;
  fileUrl: string;
  isPublished?: boolean;
}

export interface UpdateMaterialPayload {
  title?: string;
  description?: string;
  materialType?: MaterialType;
  fileUrl?: string;
  isPublished?: boolean;
}
