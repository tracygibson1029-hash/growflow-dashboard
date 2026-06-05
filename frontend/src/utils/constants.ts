export const APP_NAME = 'GrowFlow';
export const APP_TAGLINE = 'Mission Control for LinkedIn Outreach';

export const PROSPECT_STATUS_OPTIONS = [
  { value: 'lead', label: 'Lead' },
  { value: 'discovery', label: 'Discovery' },
  { value: 'proposal', label: 'Proposal' },
  { value: 'negotiation', label: 'Negotiation' },
  { value: 'signed', label: 'Signed' },
  { value: 'onboarding', label: 'Onboarding' },
  { value: 'closed', label: 'Closed' },
] as const;

export const CAMPAIGN_STATUS_OPTIONS = [
  { value: 'draft', label: 'Draft' },
  { value: 'active', label: 'Active' },
  { value: 'paused', label: 'Paused' },
  { value: 'completed', label: 'Completed' },
] as const;

export const PAGE_SIZE = 20;