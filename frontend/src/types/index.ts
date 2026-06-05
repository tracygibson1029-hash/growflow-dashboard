// ─── User ──────────────────────────────────────────────────
export interface User {
  id: string;
  email: string;
  name: string;
  company?: string;
  linkedin_profile_url?: string;
  role: 'owner' | 'admin' | 'member';
  created_at: string;
  last_login_at?: string;
}

// ─── Client (tenant) ───────────────────────────────────────
export interface Client {
  id: string;
  name: string;
  contact_email?: string;
  status: 'onboarding' | 'active' | 'paused' | 'churned';
  retainer_amount?: number;
  setup_fee?: number;
  onboarding_start_date?: string;
  active_since?: string;
}

// ─── Campaign ──────────────────────────────────────────────
export interface Campaign {
  id: string;
  client_id: string;
  title: string;
  status: 'draft' | 'active' | 'completed' | 'paused';
  target_audience?: string;
  outreach_volume_target?: number;
  start_date?: string;
  end_date?: string;
}

// ─── Lead / Prospect ───────────────────────────────────────
export interface Prospect {
  id: string;
  company_name: string;
  contact_person?: string;
  contact_email?: string;
  source?: string;
  status: string;
  linkedin_url?: string;
  notes?: string;
  estimated_mrr?: number;
  created_at: string;
}

// ─── Prospect Message (AI-generated) ───────────────────────
export interface ProspectMessage {
  id: string;
  lead_id: string;
  campaign_id: string;
  step: number;
  message_body: string;
  subject?: string;
  status: 'pending' | 'sent' | 'opened' | 'replied';
  sent_at?: string;
  created_at: string;
}

// ─── Daily Metrics ─────────────────────────────────────────
export interface DailyMetrics {
  id: number;
  client_id: string;
  campaign_id: string;
  date: string;
  connection_requests_sent: number;
  connection_requests_accepted: number;
  messages_sent: number;
  replies_received: number;
  meetings_booked: number;
  posts_published: number;
}

// ─── Meeting ───────────────────────────────────────────────
export interface Meeting {
  id: string;
  client_id: string;
  prospect_name: string;
  prospect_linkedin_url?: string;
  meeting_date: string;
  status: 'scheduled' | 'completed' | 'no-show' | 'cancelled';
}

// ─── Analytics ─────────────────────────────────────────────
export interface AnalyticsSummary {
  total_connections_sent: number;
  total_connections_accepted: number;
  total_replies: number;
  total_meetings_booked: number;
  total_meetings_held: number;
  acceptance_rate: number;
  reply_rate: number;
  meeting_conversion_rate: number;
}

export interface TimelinePoint {
  date: string;
  connections_sent: number;
  connections_accepted: number;
  replies: number;
  meetings_booked: number;
}

// ─── Auth ──────────────────────────────────────────────────
export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  name: string;
  company?: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

// ─── API ───────────────────────────────────────────────────
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  total_pages: number;
}

export interface ApiError {
  message: string;
  code?: string;
  status?: number;
}