export enum UserRole {
  ADMIN = 'ADMIN',
  TEACHER = 'TEACHER',
  STUDENT = 'STUDENT',
}

export enum AccountStatus {
  ACTIVE = 'ACTIVE',
  PENDING = 'PENDING',
  SUSPENDED = 'SUSPENDED',
}

export const ALLOWED_PUBLIC_REGISTRATION_ROLES = [
  UserRole.STUDENT,
  UserRole.TEACHER,
] as const;

export type PublicRegistrationRole = typeof ALLOWED_PUBLIC_REGISTRATION_ROLES[number];
