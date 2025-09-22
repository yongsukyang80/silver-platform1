import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import toast from 'react-hot-toast';

// Create axios instance
export const apiClient: AxiosInstance = axios.create({
  baseURL: '/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for auth token
apiClient.interceptors.request.use(
  (config: AxiosRequestConfig): any => {
    // Get token from localStorage or auth store
    const authData = localStorage.getItem('auth-storage');
    if (authData) {
      try {
        const parsedAuth = JSON.parse(authData);
        if (parsedAuth.state.accessToken) {
          config.headers = {
            ...config.headers,
            Authorization: `Bearer ${parsedAuth.state.accessToken}`,
          };
        }
      } catch (error) {
        console.error('Error parsing auth data:', error);
      }
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response: AxiosResponse) => {
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    // Handle 401 unauthorized errors
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const authData = localStorage.getItem('auth-storage');
        if (authData) {
          const parsedAuth = JSON.parse(authData);
          const refreshToken = parsedAuth.state.refreshToken;

          if (refreshToken) {
            // Try to refresh the token
            const response = await axios.post('/api/auth/refresh', {
              refreshToken,
            });

            const { accessToken } = response.data.data;
            
            // Update the token in localStorage
            parsedAuth.state.accessToken = accessToken;
            localStorage.setItem('auth-storage', JSON.stringify(parsedAuth));

            // Retry the original request with new token
            originalRequest.headers.Authorization = `Bearer ${accessToken}`;
            return apiClient(originalRequest);
          }
        }
      } catch (refreshError) {
        // Refresh failed, redirect to login
        localStorage.removeItem('auth-storage');
        window.location.href = '/auth/login';
        return Promise.reject(refreshError);
      }
    }

    // Handle other errors
    if (error.response) {
      const { status, data } = error.response;
      
      switch (status) {
        case 400:
          toast.error(data.message || '잘못된 요청입니다.');
          break;
        case 403:
          toast.error('접근 권한이 없습니다.');
          break;
        case 404:
          toast.error('요청한 리소스를 찾을 수 없습니다.');
          break;
        case 429:
          toast.error('너무 많은 요청을 보냈습니다. 잠시 후 다시 시도해주세요.');
          break;
        case 500:
          toast.error('서버 오류가 발생했습니다. 잠시 후 다시 시도해주세요.');
          break;
        default:
          toast.error(data.message || '오류가 발생했습니다.');
      }
    } else if (error.request) {
      // Network error
      toast.error('네트워크 연결을 확인해주세요.');
    } else {
      // Something else happened
      toast.error('예상치 못한 오류가 발생했습니다.');
    }

    return Promise.reject(error);
  }
);

// Utility functions for common HTTP methods
export const api = {
  get: <T = any>(url: string, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> => {
    return apiClient.get<T>(url, config);
  },

  post: <T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> => {
    return apiClient.post<T>(url, data, config);
  },

  put: <T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> => {
    return apiClient.put<T>(url, data, config);
  },

  patch: <T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> => {
    return apiClient.patch<T>(url, data, config);
  },

  delete: <T = any>(url: string, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> => {
    return apiClient.delete<T>(url, config);
  },
};

export default apiClient;
