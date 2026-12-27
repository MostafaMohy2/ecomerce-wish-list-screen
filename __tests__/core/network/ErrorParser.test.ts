import { ErrorParser } from '../../../lib/core/network/ErrorParser';
import type { AppError } from '../../../lib/core/types/AppError';

describe('ErrorParser', () => {
  it('returns existing AppError unchanged', () => {
    const existing: AppError = { kind: 'network', message: 'Offline' };
    expect(ErrorParser.parse(existing)).toBe(existing);
  });

  it('parses business fail payload', () => {
    const result = ErrorParser.parse({
      statusMsg: 'fail',
      message: 'Incorrect email or password',
    });
    expect(result).toEqual({
      kind: 'justMessage',
      message: 'Incorrect email or password',
    });
  });

  it('parses timeout error', () => {
    expect(ErrorParser.parse({ code: 'ECONNABORTED' }).kind).toBe('timeout');
  });

  it('parses 401 as loginRequired with forceLogout', () => {
    const result = ErrorParser.parse({
      isAxiosError: true,
      response: { status: 401, data: { message: 'Invalid token' } },
    });
    expect(result.kind).toBe('loginRequired');
    if (result.kind === 'loginRequired') {
      expect(result.forceLogout).toBe(true);
    }
  });

  it('parses 500 as server error', () => {
    const result = ErrorParser.parse({
      isAxiosError: true,
      response: { status: 500, data: { message: 'Boom' } },
    });
    expect(result).toEqual({
      kind: 'server',
      statusCode: 500,
      message: 'Boom',
    });
  });

  it('parses 400 validation message from errors.msg', () => {
    const result = ErrorParser.parse({
      isAxiosError: true,
      response: { status: 400, data: { errors: { msg: 'Invalid phone' } } },
    });
    expect(result).toEqual({
      kind: 'justMessage',
      message: 'Invalid phone',
    });
  });

  it('parses offline axios error as network', () => {
    expect(ErrorParser.parse({ isAxiosError: true }).kind).toBe('network');
  });

  it('falls back to unknown for arbitrary error', () => {
    expect(ErrorParser.parse(new Error('wat')).kind).toBe('unknown');
  });
});
