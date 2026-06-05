import { v4 as uuidv4 } from 'uuid';
import * as campaignsRepo from '../db/queries/campaigns.js';
import type { CampaignRow } from '../db/queries/campaigns.js';

export async function listCampaigns(clientId: string): Promise<CampaignRow[]> {
  return campaignsRepo.listCampaignsByClient(clientId);
}

export async function getCampaign(id: string): Promise<CampaignRow | null> {
  return campaignsRepo.findCampaignById(id);
}

export async function createCampaign(data: {
  clientId: string;
  title: string;
  targetAudience?: string;
  volumeTarget?: number;
  startDate?: string;
}): Promise<CampaignRow> {
  return campaignsRepo.createCampaign({
    id: uuidv4(),
    client_id: data.clientId,
    title: data.title,
    status: 'draft',
    target_audience: data.targetAudience || null,
    outreach_volume_target: data.volumeTarget || null,
    start_date: data.startDate || new Date().toISOString().split('T')[0],
  });
}

export async function updateCampaign(id: string, data: Partial<CampaignRow>): Promise<CampaignRow | null> {
  return campaignsRepo.updateCampaign(id, data);
}

export async function deleteCampaign(id: string): Promise<void> {
  await campaignsRepo.updateCampaign(id, { status: 'completed' } as any);
}