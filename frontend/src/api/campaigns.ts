import apiClient from './client';
import type { Campaign } from '../types';

export async function listCampaigns(): Promise<Campaign[]> {
  const response = await apiClient.get<Campaign[]>('/campaigns');
  return response.data;
}

export async function getCampaign(id: string): Promise<Campaign> {
  const response = await apiClient.get<Campaign>(`/campaigns/${id}`);
  return response.data;
}

export async function createCampaign(data: Partial<Campaign>): Promise<Campaign> {
  const response = await apiClient.post<Campaign>('/campaigns', data);
  return response.data;
}

export async function updateCampaign(id: string, data: Partial<Campaign>): Promise<Campaign> {
  const response = await apiClient.patch<Campaign>(`/campaigns/${id}`, data);
  return response.data;
}

export async function deleteCampaign(id: string): Promise<void> {
  await apiClient.delete(`/campaigns/${id}`);
}