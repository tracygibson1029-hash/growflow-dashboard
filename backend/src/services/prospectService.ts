import * as leadsRepo from '../db/queries/leads.js';
import * as metricsRepo from '../db/queries/metrics.js';
import type { LeadRow } from '../db/queries/leads.js';

export interface ProspectFilters {
  status?: string;
  search?: string;
  sort?: string;
  page?: number;
  limit?: number;
}

export async function listProspects(
  campaignId: string,
  filters: ProspectFilters
) {
  const limit = filters.limit || 20;
  const offset = ((filters.page || 1) - 1) * limit;

  const { rows, total } = await leadsRepo.listLeadsByCampaign(campaignId, {
    status: filters.status,
    search: filters.search,
    sort: filters.sort,
    limit,
    offset,
  });

  return {
    data: rows,
    total,
    page: filters.page || 1,
    limit,
    total_pages: Math.ceil(total / limit),
  };
}

export async function markProspectSent(leadId: string, clientId: string, campaignId: string) {
  const lead = await leadsRepo.findLeadById(leadId);
  if (!lead) throw new Error('Prospect not found');

  await leadsRepo.updateLeadStatus(leadId, 'sent');

  // Log the daily metric
  await metricsRepo.logMetric({
    client_id: clientId,
    campaign_id: campaignId,
    connection_requests_sent: 1,
    messages_sent: 1,
  });
}