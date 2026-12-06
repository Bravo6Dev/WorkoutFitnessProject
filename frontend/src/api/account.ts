import { apiRequest } from './client';

export interface User {
  id: number;
  name: string;
  phone: string;
}

export interface Credentials {
  phone: string;
  password: string;
}

export interface Registration extends Credentials {
  name: string;
  passwordConfirmation: string;
}

export interface PasswordChange {
  currentPassword: string;
  newPassword: string;
  newPasswordConfirmation: string;
}

interface AuthResult {
  token: string;
  user: User;
}

export function login(body: Credentials) {
  return apiRequest<AuthResult>('/auth/login', { method: 'POST', body });
}

export function register(body: Registration) {
  return apiRequest<AuthResult>('/auth/register', { method: 'POST', body });
}

export function logout() {
  return apiRequest<void>('/auth/logout', { method: 'POST' });
}

export function getAccount(signal?: AbortSignal) {
  return apiRequest<User>('/account', { signal });
}

export function updateName(name: string) {
  return apiRequest<User>('/account', { method: 'PATCH', body: { name } });
}

export function changePassword(body: PasswordChange) {
  return apiRequest<void>('/account/password', { method: 'PUT', body });
}
