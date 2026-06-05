import apiClient from './client';
import type { Prospect, ProspectMessage, PaginatedResponse } from '../types';

export interface ProspectFilters {
  status?: string;
  search?: string;
  sort?: string;
  page?: number;
  limit?: number;
}

export async function listProspects(
  campaignId: string,
  filters: ProspectFilters = {}
): Promise<PaginatedResponse<Prospect>> {
  const params = new URLSearchParams();
  if (filters.status) params.set('status', filters.status);
  if (filters.search) params.set('search', filters.search);
  if (filters.sort) params.set('sort', filters.sort);
  if (filters.page) params.set('page', String(filters.page));
  if (filters.limit) params.set('limit', String(filters.limit));

  const response = await apiClient.get<PaginatedResponse<Prospect>>(
    `/campaigns/${campaignId}/prospects?${params.toString()}`
  );
  return response.data;
}

export async function getAllProspects(filters: ProspectFilters = {}): Promise<PaginatedResponse<Prospect>> {
  const params = new URLSearchParams();
  if (filters.status) params.set('status', filters.status);
  if (filters.search) params.set('search', filters.search);
  if (filters.page) params.set('page', String(filters.page));
  if (filters.limit) params.set('limit', String(filters.limit));

  const response = await apiClient.get<PaginatedResponse<Prospect>>(`/prospects?${params.toString()}`);
  return response.data;
}

export async function getProspectMessages(leadId: string): Promise<ProspectMessage[]> {
  const response = await apiClient.get<ProspectMessage[]>(`/prospects/${leadId}/messages`);
  return response.data;
}

export async function markProspectSent(leadId: string): Promise<void> {
  await apiClient.patch(`/prospects/${leadId}/status`, { status: 'sent' });
}

export async function addProspectNote(leadId: string, note: string): Promise<void> {
  await apiClient.post(`/prospects/${leadId}/note`, { note });
}