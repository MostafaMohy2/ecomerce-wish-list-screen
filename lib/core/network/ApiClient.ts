import axios, { type InternalAxiosRequestConfig } from 'axios';
import { getItem, removeItem } from '../local/LocalStorage';
import { resetToLogin } from '../navigation/navigationRef';
import { Toaster } from '../utils/Toaster';
import { ErrorParser } from './ErrorParser';

const AUTH_WHITELIST_PATHS = [
  '/api/v1/auth/signin',
  '/api/v1/auth/signup',
  '/api/v1/auth/forgotPasswords',
  '/api/v1/auth/verifyResetCode',
  '/api/v1/auth/resetPassword',
] as const;

const REDACTED_KEYS = new Set([
  'token',
  'authorization',
  'password',
  'repassword',
  'resetcode',
]);

export function isAuthWhitelisted(url?: string): boolean {
  if (!url) {
    return false;
  }
  return AUTH_WHITELIST_PATHS.some(path => url.includes(path));
}

export function redactSensitiveFields(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(redactSensitiveFields);
  }
  if (typeof value === 'object' && value !== null) {
    const result: Record<string, unknown> = {};
    for (const [key, entry] of Object.entries(value)) {
      if (REDACTED_KEYS.has(key.toLowerCase())) {
        result[key] = '[REDACTED]';
      } else {
        result[key] = redactSensitiveFields(entry);
      }
    }
    return result;
  }
  return value;
}

const api = axios.create({
  baseURL: 'https://ecommerce.routemisr.com',
  timeout: 100000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    if (!isAuthWhitelisted(config.url)) {
      const token: unknown = await getItem('token');
      if (typeof token === 'string' && token.length > 0) {
        config.headers.token = token;
      }
    }

    if (__DEV__) {
      console.log(
        `[API Request] ${config.method?.toUpperCase()} ${config.url}`,
      );
    }
    return config;
  },
  error => Promise.reject(ErrorParser.parse(error)),
);

api.interceptors.response.use(
  response => {
    const body = response.data as { statusMsg?: string } | undefined;
    if (body?.statusMsg === 'fail') {
      return Promise.reject(ErrorParser.parse(body));
    }

    if (__DEV__) {
      console.log(`[API Response] ${response.status} ${response.config.url}`);
    }
    return response;
  },
  async error => {
    const requestUrl = (error as { config?: { url?: string } })?.config?.url;
    const isWhitelisted = isAuthWhitelisted(requestUrl);
    const appError = ErrorParser.parse(error);

    if (__DEV__) {
      console.log(
        `[API Response Error] ${appError.kind} ${requestUrl ?? ''}`,
        appError.message,
      );
    }

    if (appError.kind === 'loginRequired' && !isWhitelisted) {
      await removeItem('token');
      Toaster.showError(appError.message);
      resetToLogin();
    }

    return Promise.reject(appError);
  },
);

export default api;
