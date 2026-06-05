import db from '../client.js';

export interface ClientRow {
  id: string;
  name: string;
  contact_email: string | null;
  status: string;
  retainer_amount: number | null;
  setup_fee: number | null;
  onboarding_start_date: string | null;
  active_since: string | null;
}

export async function findClientById(id: string): Promise<ClientRow | null> {
  const result = await db.execute({
    sql: 'SELECT * FROM clients WHERE id = ?',
    args: [id],
  });
  return result.rows[0] as ClientRow | null;
}

export async function listClients(): Promise<ClientRow[]> {
  const result = await db.execute('SELECT * FROM clients ORDER BY name');
  return result.rows as ClientRow[];
}

export async function createClient(data: Partial<ClientRow>): Promise<ClientRow> {
  const result = await db.execute({
    sql: `INSERT INTO clients (id, name, contact_email, status, retainer_amount, setup_fee)
          VALUES (?, ?, ?, ?, ?, ?) RETURNING *`,
    args: [data.id, data.name, data.contact_email || null, data.status || 'onboarding',
           data.retainer_amount || null, data.setup_fee || null],
  });
  return result.rows[0] as ClientRow;
}