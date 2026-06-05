import { useQuery } from '@tanstack/react-query';
import * as campaignsApi from '../api/campaigns';

export function useCampaigns() {
  return useQuery({
    queryKey: ['campaigns'],
    queryFn: campaignsApi.listCampaigns,
  });
}

export function useCampaign(id: string) {
  return useQuery({
    queryKey: ['campaign', id],
    queryFn: () => campaignsApi.getCampaign(id),
    enabled: !!id,
  });
}