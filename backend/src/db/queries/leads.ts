import db from '../client.js';

export interface LeadRow {
  id: string;
  company_name: string;
  contact_person: string | null;
  contact_email: string | null;
  source: string | null;
  status: string;
  notes: string | null;
  linkedin_url: string | null;
  estimated_mrr: number | null;
  created_at: string;
}

export async function listLeadsByCampaign(
  campaignId: string,
  { status, search, sort, limit, offset }: {
    status?: string;
    search?: string;
    sort?: string;
    limit: number;
    offset: number;
  }
): Promise<{ rows: LeadRow[]; total: number }> {
  const conditions: string[] = ['1=1'];
  const args: any[] = [];

  if (status) {
    conditions.push('l.status = ?');
    args.push(status);
  }
  if (search) {
    conditions.push('(l.company_name LIKE ? OR l.contact_person LIKE ?)');
    args.push(`%${search}%`, `%${search}%`);
  }

  const whereClause = conditions.join(' AND ');
  const orderBy = sort === 'created_at:asc' ? 'l.created_at ASC' : 'l.created_at DESC';

  const countResult = await db.execute({
    sql: `SELECT COUNT(*) as count FROM leads l WHERE ${whereClause}`,
    args,
  });
  const total = (countResult.rows[0] as any)?.count || 0;

  const result = await db.execute({
    sql: `SELECT * FROM leads l WHERE ${whereClause} ORDER BY ${orderBy} LIMIT ? OFFSET ?`,
    args: [...args, limit, offset],
  });

  return { rows: result.rows as LeadRow[], total };
}

export async function findLeadById(id: string): Promise<LeadRow | null> {
  const result = await db.execute({
    sql: 'SELECT * FROM leads WHERE id = ?',
    args: [id],
  });
  return result.rows[0] as LeadRow | null;
}

export async function updateLeadStatus(id: string, status: string): Promise<LeadRow | null> {
  const result = await db.execute({
    sql: 'UPDATE leads SET status = ? WHERE id = ? RETURNING *',
    args: [status, id],
  });
  return result.rows[0] as LeadRow | null;
}