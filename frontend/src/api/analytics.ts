import apiClient from './client';
import type { AnalyticsSummary, TimelinePoint } from '../types';

export async function getAnalyticsSummary(): Promise<AnalyticsSummary> {
  const response = await apiClient.get<AnalyticsSummary>('/analytics/summary');
  return response.data;
}

export async function getCampaignAnalytics(campaignId: string): Promise<AnalyticsSummary> {
  const response = await apiClient.get<AnalyticsSummary>(`/analytics/${campaignId}`);
  return response.data;
}

export async function getTimeline(from?: string, to?: string): Promise<TimelinePoint[]> {
  const params = new URLSearchParams();
  if (from) params.set('from', from);
  if (to) params.set('to', to);
  const response = await apiClient.get<TimelinePoint[]>(`/analytics/timeline?${params.toString()}`);
  return response.data;
}