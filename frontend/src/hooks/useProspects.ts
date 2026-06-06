import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as prospectsApi from '../api/prospects';
import type { ProspectFilters } from '../api/prospects';

export function useProspects(campaignId: string, filters: ProspectFilters = {}) {
  return useQuery({
    queryKey: ['prospects', campaignId, filters],
    queryFn: () => prospectsApi.listProspects(campaignId, filters),
    staleTime: 15_000,
    refetchInterval: 30_000,
    retry: 2,
    retryDelay: 1000,
  });
}

export function useAllProspects(filters: ProspectFilters = {}) {
  return useQuery({
    queryKey: ['prospects', 'all', filters],
    queryFn: () => prospectsApi.getAllProspects(filters),
    staleTime: 15_000,
    refetchInterval: 30_000,
    retry: 2,
    retryDelay: 1000,
  });
}

export function useMarkProspectSent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (leadId: string) => prospectsApi.markProspectSent(leadId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['prospects'] });
      queryClient.invalidateQueries({ queryKey: ['analytics'] });
    },
  });
}