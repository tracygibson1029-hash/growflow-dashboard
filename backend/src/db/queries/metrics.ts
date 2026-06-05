import db from '../client.js';

export interface MetricsRow {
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

export async function getMetricsByCampaign(campaignId: string, from?: string, to?: string): Promise<MetricsRow[]> {
  const conditions: string[] = ['campaign_id = ?'];
  const args: any[] = [campaignId];
  if (from) { conditions.push('date >= ?'); args.push(from); }
  if (to) { conditions.push('date <= ?'); args.push(to); }
  const result = await db.execute({
    sql: `SELECT * FROM daily_metrics WHERE ${conditions.join(' AND ')} ORDER BY date ASC`,
    args,
  });
  return result.rows as MetricsRow[];
}

export async function logMetric(data: Partial<MetricsRow>): Promise<MetricsRow> {
  const result = await db.execute({
    sql: `INSERT INTO daily_metrics (client_id, campaign_id, date, connection_requests_sent, connection_requests_accepted, messages_sent, replies_received, meetings_booked, posts_published)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING *`,
    args: [data.client_id, data.campaign_id, data.date || new Date().toISOString().split('T')[0],
           data.connection_requests_sent || 0, data.connection_requests_accepted || 0,
           data.messages_sent || 0, data.replies_received || 0,
           data.meetings_booked || 0, data.posts_published || 0],
  });
  return result.rows[0] as MetricsRow;
}