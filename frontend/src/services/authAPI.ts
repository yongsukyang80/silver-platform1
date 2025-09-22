import { AuthRequest, RegisterRequest, User, AuthResponse, APIResponse } from '@/types';
import { apiClient } from './apiClient';

export const authAPI = {
  // Login user
  login: async (credentials: AuthRequest): Promise<AuthResponse> => {
    const response = await apiClient.post<AuthResponse>('/auth/login', credentials);
    return response.data;
  },

  // Register user
  register: async (data: RegisterRequest): Promise<AuthResponse> => {
    const response = await apiClient.post<AuthResponse>('/auth/register', {
      email: data.email,
      password: data.password,
      name: data.name,
      phone: data.phone,
    });
    return response.data;
  },

  // Logout user
  logout: async (): Promise<APIResponse> => {
    const response = await apiClient.post<APIResponse>('/auth/logout');
    return response.data;
  },

  // Refresh access token
  refreshToken: async (refreshToken: string): Promise<APIResponse<{ accessToken: string }>> => {
    const response = await apiClient.post<APIResponse<{ accessToken: string }>>(
      '/auth/refresh',
      { refreshToken }
    );
    return response.data;
  },

  // Update user profile
  updateProfile: async (profileData: Partial<User>): Promise<APIResponse<{ user: User }>> => {
    const response = await apiClient.put<APIResponse<{ user: User }>>(
      '/users/profile',
      profileData
    );
    return response.data;
  },

  // Get current user profile
  getProfile: async (): Promise<APIResponse<{ user: User }>> => {
    const response = await apiClient.get<APIResponse<{ user: User }>>('/users/profile');
    return response.data;
  },

  // Change password
  changePassword: async (currentPassword: string, newPassword: string): Promise<APIResponse> => {
    const response = await apiClient.put<APIResponse>('/users/change-password', {
      currentPassword,
      newPassword,
    });
    return response.data;
  },

  // Request password reset
  requestPasswordReset: async (email: string): Promise<APIResponse> => {
    const response = await apiClient.post<APIResponse>('/auth/forgot-password', { email });
    return response.data;
  },

  // Reset password
  resetPassword: async (token: string, newPassword: string): Promise<APIResponse> => {
    const response = await apiClient.post<APIResponse>('/auth/reset-password', {
      token,
      newPassword,
    });
    return response.data;
  },

  // Verify email
  verifyEmail: async (token: string): Promise<APIResponse> => {
    const response = await apiClient.post<APIResponse>('/auth/verify-email', { token });
    return response.data;
  },

  // Resend verification email
  resendVerificationEmail: async (): Promise<APIResponse> => {
    const response = await apiClient.post<APIResponse>('/auth/resend-verification');
    return response.data;
  },
};
