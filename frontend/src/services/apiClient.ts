import axios from 'axios';

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1';

export const USE_MOCK_BY_DEFAULT =
  String(import.meta.env.VITE_USE_MOCK_API ?? 'true').toLowerCase() === 'true';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 65000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export interface ApiError {
  message: string;
  status?: number;
  detail?: string;
}

export function normalizeApiError(error: unknown): ApiError {
  if (axios.isAxiosError(error)) {
    const detail =
      typeof error.response?.data === 'object' && error.response?.data !== null
        ? (error.response.data as { detail?: string }).detail
        : undefined;
    return {
      message:
        detail ||
        error.message ||
        'Unable to reach the EduImpact backend API.',
      status: error.response?.status,
      detail,
    };
  }
  if (error instanceof Error) {
    return { message: error.message };
  }
  return { message: 'An unexpected error occurred.' };
}
