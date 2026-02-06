// lib/api.ts
import axios from 'axios';

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8080';

// Create an axios instance with base configuration
const apiClient = axios.create({
  baseURL: `${BACKEND_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add a request interceptor to include the token in all requests
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add a response interceptor to handle errors globally if needed
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // Handle global error cases here if needed
    return Promise.reject(error);
  }
);

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials {
  email: string;
  password: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message: string;
  error?: string;
}

export interface User {
  id: number;
  email: string;
}

export interface AuthResponse {
  message: string;
  token: string;
  user: User;
}

/**
 * Authentication API functions
 */
export const authApi = {
  login: async (credentials: LoginCredentials): Promise<ApiResponse<AuthResponse>> => {
    try {
      const response = await apiClient.post<AuthResponse>('/auth/login', credentials);
      
      return {
        success: true,
        data: response.data,
        message: 'Login successful',
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Login failed',
        error: error.response?.data?.message || 'Login failed',
      };
    }
  },

  register: async (credentials: RegisterCredentials): Promise<ApiResponse<AuthResponse>> => {
    try {
      const response = await apiClient.post<AuthResponse>('/auth/register', credentials);
      
      return {
        success: true,
        data: response.data,
        message: 'Registration successful',
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Registration failed',
        error: error.response?.data?.message || 'Registration failed',
      };
    }
  },

  getProfile: async (): Promise<ApiResponse<{ message: string; user: User }>> => {
    try {
      const response = await apiClient.get<{ message: string; user: User }>('/users/profile');
      
      return {
        success: true,
        data: response.data,
        message: 'Profile retrieved successfully',
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to get profile',
        error: error.response?.data?.message || 'Failed to get profile',
      };
    }
  },
};

export default apiClient;