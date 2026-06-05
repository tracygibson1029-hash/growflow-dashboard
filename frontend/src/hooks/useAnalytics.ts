import { useQuery } from '@tanstack/react-query';
import * as analyticsApi from '../api/analytics';

export function useAnalyticsSummary() {
  return useQuery({
    queryKey: ['analytics', 'summary'],
    queryFn: analyticsApi.getAnalyticsSummary,
    staleTime: 60_000,
  });
}

export function useCampaignAnalytics(campaignId: string) {
  return useQuery({
    queryKey: ['analytics', campaignId],
    queryFn: () => analyticsApi.getCampaignAnalytics(campaignId),
    enabled: !!campaignId,
    staleTime: 60_000,
  });
}

export function useTimeline(from?: string, to?: string) {
  return useQuery({
    queryKey: ['analytics', 'timeline', from, to],
    queryFn: () => analyticsApi.getTimeline(from, to),
    staleTime: 60_000,
  });
}