import AuthResponse from "../models/AuthResponse.ts";
import RegisterRequest from "../models/RegisterRequest.ts";
import api from "../../../core/network/ApiClient.ts";
import LoginRequest from "../models/LoginRequest.ts";
import { saveItem, saveObject } from '../../../core/local/LocalStorage.ts';

const USER_PROFILE_KEY = 'user_profile';

export async function registerUser(
  registerRequest: RegisterRequest,
): Promise<AuthResponse> {
  const response = await api.post<AuthResponse>(
    '/api/v1/auth/signup',
    registerRequest,
  );
  if (response.data.statusMsg !== 'fail') {
    await saveItem('token', response.data.token ?? '');
    await saveObject(USER_PROFILE_KEY, {
      name: response.data.user?.name ?? registerRequest.name,
      email: response.data.user?.email ?? registerRequest.email,
      phone: registerRequest.phone,
    });
  }
  return response.data;
}

export async function loginUser(
  loginRequest: LoginRequest,
): Promise<AuthResponse> {
  const response = await api.post<AuthResponse>(
    '/api/v1/auth/signin',
    loginRequest,
  );
  if (response.data.statusMsg !== 'fail') {
    await saveItem('token', response.data.token ?? '');
    await saveObject(USER_PROFILE_KEY, {
      name: response.data.user?.name,
      email: response.data.user?.email ?? loginRequest.email,
    });
  }
  return response.data;
}