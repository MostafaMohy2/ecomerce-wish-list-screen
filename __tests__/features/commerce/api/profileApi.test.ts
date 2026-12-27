import apiClient from '../../../../lib/core/network/ApiClient';
import { saveItem } from '../../../../lib/core/local/LocalStorage';
import {
  changeMyPassword,
  getAddresses,
  updateMe,
  verifyToken,
} from '../../../../lib/features/commerce/api/profileApi';

jest.mock('../../../../lib/core/network/ApiClient', () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
    put: jest.fn(),
  },
}));

jest.mock('../../../../lib/core/local/LocalStorage', () => ({
  saveItem: jest.fn(async () => undefined),
}));

const mockedGet = apiClient.get as jest.Mock;
const mockedPut = apiClient.put as jest.Mock;
const mockedSaveItem = saveItem as jest.Mock;

describe('profileApi', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('verifyToken calls GET /api/v1/auth/verifyToken', async () => {
    const payload = {
      message: 'verified',
      decoded: { id: 'u1', name: 'Ahmed', role: 'user' },
    };
    mockedGet.mockResolvedValueOnce({ data: payload });

    const result = await verifyToken();

    expect(mockedGet).toHaveBeenCalledWith('/api/v1/auth/verifyToken');
    expect(result).toEqual(payload);
  });

  it('updateMe calls PUT /api/v1/users/updateMe/ with trailing slash', async () => {
    const request = {
      name: 'Ahmed Ali',
      email: 'ahmed@example.com',
      phone: '01012345678',
    };
    const responseData = { message: 'success', user: request };
    mockedPut.mockResolvedValueOnce({ data: responseData });

    const result = await updateMe(request);

    expect(mockedPut).toHaveBeenCalledWith('/api/v1/users/updateMe/', request);
    expect(result).toEqual(responseData);
  });

  it('changeMyPassword calls PUT /api/v1/users/changeMyPassword and saves rotated token', async () => {
    const request = {
      currentPassword: 'oldPassword',
      password: 'newPassword1',
      rePassword: 'newPassword1',
    };
    const responseData = { message: 'success', token: 'new-jwt-token' };
    mockedPut.mockResolvedValueOnce({ data: responseData });

    const result = await changeMyPassword(request);

    expect(mockedPut).toHaveBeenCalledWith(
      '/api/v1/users/changeMyPassword',
      request,
    );
    expect(mockedSaveItem).toHaveBeenCalledWith('token', 'new-jwt-token');
    expect(result).toEqual(responseData);
  });

  it('changeMyPassword skips saveItem when backend omits token', async () => {
    const request = {
      currentPassword: 'oldPassword',
      password: 'newPassword1',
      rePassword: 'newPassword1',
    };
    mockedPut.mockResolvedValueOnce({ data: { message: 'success' } });

    await changeMyPassword(request);

    expect(mockedSaveItem).not.toHaveBeenCalled();
  });

  it('getAddresses calls GET /api/v1/addresses', async () => {
    const responseData = {
      results: 1,
      status: 'success',
      data: [
        {
          _id: 'a1',
          name: 'Home',
          details: '10 Tahrir St',
          phone: '01012345678',
          city: 'Cairo',
        },
      ],
    };
    mockedGet.mockResolvedValueOnce({ data: responseData });

    const result = await getAddresses();

    expect(mockedGet).toHaveBeenCalledWith('/api/v1/addresses');
    expect(result).toEqual(responseData);
  });
});
