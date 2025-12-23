import { api } from './apiClient';
import { USER_ENDPOINTS } from '../constants/apiEndpoints';

export interface UserCreateDto {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  role: string;
  departmentId?: number;
  phoneNumber?: string;
}

export interface UserResponseDto {
  userId: number;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  departmentId?: number;
  phoneNumber?: string;
  isActive: boolean;
  createdAt: string;
}

export interface UserUpdateDto {
  firstName: string;
  lastName: string;
  email: string;
  role: number;
  departmentId?: number;
  phoneNumber?: string;
  isActive: boolean;
}

export const userService = {
  // Get all users
  getAllUsers: async (): Promise<UserResponseDto[]> => {
    return api.get<UserResponseDto[]>(USER_ENDPOINTS.GET_ALL);
  },

  // Create user
  createUser: async (userData: UserCreateDto): Promise<{ message: string; userId: number }> => {
    return api.post<{ message: string; userId: number }>(USER_ENDPOINTS.CREATE, userData);
  },

  // Get user by ID
  getUserById: async (id: number): Promise<UserResponseDto> => {
    return api.get<UserResponseDto>(USER_ENDPOINTS.GET_BY_ID(id));
  },

  // Update user
  updateUser: async (id: number, userData: UserUpdateDto): Promise<{ message: string }> => {
    return api.put<{ message: string }>(USER_ENDPOINTS.UPDATE(id), userData);
  },

  // Deactivate user
  deactivateUser: async (id: number): Promise<{ message: string }> => {
    return api.delete<{ message: string }>(USER_ENDPOINTS.DELETE(id));
  },
};