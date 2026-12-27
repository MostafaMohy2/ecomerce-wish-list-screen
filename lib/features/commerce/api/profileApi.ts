import apiClient from '../../../core/network/ApiClient';
import { saveItem } from '../../../core/local/LocalStorage';
import type {
  AddressesResponse,
  ChangePasswordRequest,
  ChangePasswordResponse,
  UpdateProfileRequest,
  UpdateProfileResponse,
  VerifyTokenResponse,
} from '../types/profileTypes';

export async function verifyToken(): Promise<VerifyTokenResponse> {
  const response = await apiClient.get<VerifyTokenResponse>(
    '/api/v1/auth/verifyToken',
  );
  return response.data;
}

export async function updateMe(
  payload: UpdateProfileRequest,
): Promise<UpdateProfileResponse> {
  const response = await apiClient.put<UpdateProfileResponse>(
    '/api/v1/users/updateMe/',
    payload,
  );
  return response.data;
}

export async function changeMyPassword(
  payload: ChangePasswordRequest,
): Promise<ChangePasswordResponse> {
  const response = await apiClient.put<ChangePasswordResponse>(
    '/api/v1/users/changeMyPassword',
    payload,
  );
  if (response.data.token) {
    await saveItem('token', response.data.token);
  }
  return response.data;
}

export async function getAddresses(): Promise<AddressesResponse> {
  const response = await apiClient.get<AddressesResponse>('/api/v1/addresses');
  return response.data;
}
