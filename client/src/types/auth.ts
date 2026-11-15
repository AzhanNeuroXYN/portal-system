export type UserRole = 'ADMIN' | 'TEACHER' | 'STUDENT';
export type AccountStatus = 'ACTIVE' | 'PENDING' | 'SUSPENDED';

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  universityId: string;
  identifier?: string;
  status: AccountStatus;
  isApproved?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface UniversityOption {
  _id: string;
  id?: string;
  name: string;
  code: string;
  domain: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterPayload {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword: string;
  role: 'STUDENT' | 'TEACHER';
  universityId: string;
  identifier?: string;
}

export interface AuthResponseData {
  user: User;
  accessToken: string;
}

export interface RegisterResponseData {
  user: User;
  message?: string;
}
