import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL, STORAGE_KEYS } from '../utils/config';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

function logRequest(config: InternalAxiosRequestConfig) {
  if (!__DEV__) return;

  const { method, baseURL, url, params, data, headers } = config;
  console.log(
    `[API Request] ${method?.toUpperCase()} ${baseURL}${url}`,
    {
      params: params ?? undefined,
      data: data ?? undefined,
      headers: {
        ...headers,
        Authorization: headers.Authorization ? '[REDACTED]' : undefined,
      },
    },
  );
}

function logResponse(
  config: InternalAxiosRequestConfig,
  status: number,
  data: unknown,
  durationMs: number,
) {
  if (!__DEV__) return;

  const { method, baseURL, url } = config;
  console.log(
    `[API Response] ${method?.toUpperCase()} ${baseURL}${url} → ${status} (${durationMs}ms)`,
    data,
  );
}

function logError(error: AxiosError, durationMs?: number) {
  if (!__DEV__) return;

  const { method, baseURL, url } = error.config ?? {};
  const status = error.response?.status ?? 'NETWORK_ERROR';
  const duration = durationMs != null ? ` (${durationMs}ms)` : '';

  console.log(
    `[API Error] ${method?.toUpperCase()} ${baseURL}${url} → ${status}${duration}`,
    error.response?.data ?? error.message,
  );
}

api.interceptors.request.use(async config => {
  const token = await AsyncStorage.getItem(STORAGE_KEYS.TOKEN);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  if (__DEV__) {
    (config as InternalAxiosRequestConfig & { metadata?: { startTime: number } }).metadata = {
      startTime: Date.now(),
    };
    logRequest(config);
  }

  return config;
});

api.interceptors.response.use(
  response => {
    if (__DEV__) {
      const metadata = (response.config as InternalAxiosRequestConfig & {
        metadata?: { startTime: number };
      }).metadata;
      const durationMs = metadata ? Date.now() - metadata.startTime : 0;
      logResponse(response.config, response.status, response.data, durationMs);
    }
    return response;
  },
  (error: AxiosError) => {
    if (__DEV__ && error.config) {
      const metadata = (error.config as InternalAxiosRequestConfig & {
        metadata?: { startTime: number };
      }).metadata;
      const durationMs = metadata ? Date.now() - metadata.startTime : undefined;
      logError(error, durationMs);
    }
    return Promise.reject(error);
  },
);

export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<{ error?: string }>;
    return axiosError.response?.data?.error || axiosError.message;
  }
  return 'Something went wrong';
}

export default api;
