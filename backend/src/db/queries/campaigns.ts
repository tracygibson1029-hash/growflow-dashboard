import db from '../client.js';

export interface CampaignRow {
  id: string;
  client_id: string;
  title: string;
  status: string;
  target_audience: string | null;
  outreach_volume_target: number | null;
  start_date: string | null;
  end_date: string | null;
}

export async function listCampaignsByClient(clientId: string): Promise<CampaignRow[]> {
  const result = await db.execute({
    sql: 'SELECT * FROM campaigns WHERE client_id = ? ORDER BY start_date DESC',
    args: [clientId],
  });
  return result.rows as CampaignRow[];
}

export async function findCampaignById(id: string): Promise<CampaignRow | null> {
  const result = await db.execute({
    sql: 'SELECT * FROM campaigns WHERE id = ?',
    args: [id],
  });
  return result.rows[0] as CampaignRow | null;
}

export async function createCampaign(data: Partial<CampaignRow>): Promise<CampaignRow> {
  const result = await db.execute({
    sql: `INSERT INTO campaigns (id, client_id, title, status, target_audience, outreach_volume_target, start_date)
          VALUES (?, ?, ?, ?, ?, ?, ?) RETURNING *`,
    args: [data.id, data.client_id, data.title, data.status || 'draft',
           data.target_audience || null, data.outreach_volume_target || null,
           data.start_date || new Date().toISOString().split('T')[0]],
  });
  return result.rows[0] as CampaignRow;
}

export async function updateCampaign(id: string, data: Partial<CampaignRow>): Promise<CampaignRow | null> {
  const sets: string[] = [];
  const args: any[] = [];
  for (const [key, value] of Object.entries(data)) {
    if (value !== undefined) {
      sets.push(`${key} = ?`);
      args.push(value);
    }
  }
  if (sets.length === 0) return findCampaignById(id);
  args.push(id);
  const result = await db.execute({
    sql: `UPDATE campaigns SET ${sets.join(', ')} WHERE id = ? RETURNING *`,
    args,
  });
  return result.rows[0] as CampaignRow | null;
}