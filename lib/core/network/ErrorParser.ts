import type { AppError } from '../types/AppError';

interface AxiosLikeError {
  isAxiosError?: boolean;
  code?: string;
  message?: string;
  response?: {
    status?: number;
    data?: {
      message?: string;
      statusMsg?: string;
      errors?: { msg?: string };
    };
  };
}

const DEFAULT_MESSAGES = {
  network: 'No internet connection. Please check your network and try again.',
  timeout: 'Request timed out. Please try again.',
  server: 'Something went wrong. Please try again.',
  sessionExpired: 'Session expired. Please sign in again.',
} as const;

export function isAppError(value: unknown): value is AppError {
  return (
    typeof value === 'object' &&
    value !== null &&
    'kind' in value &&
    'message' in value &&
    typeof (value as { kind: unknown }).kind === 'string' &&
    typeof (value as { message: unknown }).message === 'string'
  );
}

function extractServerMessage(error: AxiosLikeError): string | undefined {
  const data = error.response?.data;
  if (!data) {
    return undefined;
  }
  if (typeof data.errors?.msg === 'string' && data.errors.msg.length > 0) {
    return data.errors.msg;
  }
  if (typeof data.message === 'string' && data.message.length > 0) {
    return data.message;
  }
  return undefined;
}

export const ErrorParser = {
  parse(error: unknown): AppError {
    if (isAppError(error)) {
      return error;
    }

    if (typeof error === 'object' && error !== null) {
      const candidate = error as AxiosLikeError & { statusMsg?: string; msg?: string };

      if (candidate.statusMsg === 'fail') {
        const message =
          typeof candidate.message === 'string' && candidate.message.length > 0
            ? candidate.message
            : DEFAULT_MESSAGES.server;
        return { kind: 'justMessage', message };
      }

      const code = typeof candidate.code === 'string' ? candidate.code : '';
      if (code === 'ECONNABORTED' || code === 'ETIMEDOUT') {
        return { kind: 'timeout', message: DEFAULT_MESSAGES.timeout };
      }

      const status = candidate.response?.status;
      if (typeof status === 'number') {
        if (status === 401) {
          return {
            kind: 'loginRequired',
            forceLogout: true,
            message: DEFAULT_MESSAGES.sessionExpired,
          };
        }
        const serverMessage =
          extractServerMessage(candidate) ?? DEFAULT_MESSAGES.server;
        return {
          kind: 'server',
          statusCode: status,
          code: code || undefined,
          message: serverMessage,
        };
      }

      if (
        candidate.isAxiosError ||
        code === 'ERR_NETWORK' ||
        candidate.message === 'Network Error'
      ) {
        return { kind: 'network', message: DEFAULT_MESSAGES.network };
      }

      if (typeof candidate.message === 'string' && candidate.message.length > 0) {
        return { kind: 'unknown', message: candidate.message, cause: error };
      }
    }

    return {
      kind: 'unknown',
      message: DEFAULT_MESSAGES.server,
      cause: error,
    };
  },
} as const;
