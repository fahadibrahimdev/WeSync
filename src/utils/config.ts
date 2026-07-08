import { Platform } from 'react-native';

export const API_BASE_URL =
  Platform.OS === 'android'
    ? 'http://10.0.2.2:3001/api'
    : 'http://localhost:3001/api';

export const STORAGE_KEYS = {
  TOKEN: '@wesync_token',
  USER: '@wesync_user',
} as const;
