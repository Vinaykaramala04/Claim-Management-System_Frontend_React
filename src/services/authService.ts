import { api } from './apiClient';
import { AUTH_ENDPOINTS } from '../constants/apiEndpoints';
import type { LoginRequestDto, LoginResponseDto, TokenValidationResponse } from '../types/auth.types';

export const authService = {
  // Login user
  login: async (credentials: LoginRequestDto): Promise<LoginResponseDto> => {
    const response = await api.post<LoginResponseDto>(AUTH_ENDPOINTS.LOGIN, credentials);
    
    // Store token and user data
    if (response.token) {
      localStorage.setItem('token', response.token);
      // Create user object from response
      const user = {
        userId: response.userId,
        firstName: response.firstName,
        lastName: response.lastName,
        email: response.email,
        role: response.role,
        isActive: true,
        createdAt: new Date().toISOString()
      };
      localStorage.setItem('user', JSON.stringify(user));
    }
    
    return response;
  },

  // Logout user
  logout: (): void => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  // Validate token
  validateToken: async (): Promise<TokenValidationResponse> => {
    try {
      const token = localStorage.getItem('token');
      if (!token) throw new Error('No token found');
      const response = await api.post<TokenValidationResponse>(AUTH_ENDPOINTS.VALIDATE_TOKEN, token);
      return response;
    } catch (error) {
      // If token validation fails, clear storage
      authService.logout();
      throw error;
    }
  },

  // Get current user from localStorage
  getCurrentUser: () => {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  },

  // Get current token from localStorage
  getToken: (): string | null => {
    return localStorage.getItem('token');
  },

  // Check if user is authenticated
  isAuthenticated: (): boolean => {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    return !!(token && user);
  },

  // Check if token is expired (basic check)
  isTokenExpired: (): boolean => {
    const token = localStorage.getItem('token');
    if (!token) return true;

    try {
      // Decode JWT token (basic implementation)
      const payload = JSON.parse(atob(token.split('.')[1]));
      const currentTime = Date.now() / 1000;
      return payload.exp < currentTime;
    } catch (error) {
      return true;
    }
  },

  // Refresh token (if implemented in backend)
  refreshToken: async (): Promise<string> => {
    // This would be implemented if your backend supports token refresh
    throw new Error('Token refresh not implemented');
  },
};