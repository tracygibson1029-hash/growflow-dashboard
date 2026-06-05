import apiClient from './client';
import type { User } from '../types';

export async function getProfile(): Promise<User> {
  const response = await apiClient.get<User>('/settings/profile');
  return response.data;
}

export async function updateProfile(data: Partial<User>): Promise<User> {
  const response = await apiClient.patch<User>('/settings/profile', data);
  return response.data;
}