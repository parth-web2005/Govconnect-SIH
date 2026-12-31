export type UserRole = "CITIZEN" | "OFFICER" | "ADMIN";

export type DemographicCategory =
  | "STUDENT"
  | "TEENAGER"
  | "WOMAN"
  | "SENIOR"
  | "JOB_SEEKER"
  | "GENERAL";

export interface User {
  userId: string;
  name: string;
  email: string;
  role: UserRole;
  departmentId?: string | undefined;
  citizenId?: string | undefined;
  designation?: string | undefined;
  lastLoginAt?: string | undefined;
  demographicCategory?: DemographicCategory | undefined;
  gender?: "MALE" | "FEMALE" | "OTHER" | undefined;
  allowNotifications?: boolean | undefined;
  mobile?: string | undefined;
  password?: string | undefined;
}

export interface AuthSession {
  token: string;
  refreshToken?: string | undefined;
  user: User;
  role: UserRole;
  issuedAt: string;
  expiresAt: string;
}

export interface LoginRequest {
  identifier: string;
  password: string;
  role?: UserRole | undefined;
}

export interface RegisterRequest {
  name: string;
  fatherOrSpouseName?: string | undefined;
  email: string;
  mobile: string;
  password: string;
  gender?: "MALE" | "FEMALE" | "OTHER" | undefined;
  category?: DemographicCategory | undefined;
  dateOfBirth?: string | undefined;
  state?: string | undefined;
  district?: string | undefined;
}
