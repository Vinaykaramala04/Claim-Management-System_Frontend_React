// Login Request DTO
export interface LoginRequestDto {
  email: string;
  password: string;
}

// Login Response DTO (matches your backend response)
export interface LoginResponseDto {
  userId: number;
  firstName: string;
  lastName: string;
  email: string;
  role: number;
  token: string;
  expiresAt: string;
}

// User Response DTO
export interface UserResponseDto {
  userId: number;
  firstName: string;
  lastName: string;
  email: string;
  role: number;
  departmentId?: number;
  departmentName?: string;
  isActive: boolean;
  createdAt: string;
  lastLoginAt?: string;
}

// Auth State
export interface AuthState {
  user: UserResponseDto | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
}

// Token Validation Response
export interface TokenValidationResponse {
  isValid: boolean;
  user?: UserResponseDto;
}