import db from '../client.js';

export interface MeetingRow {
  id: string;
  client_id: string;
  prospect_name: string;
  prospect_linkedin_url: string | null;
  meeting_date: string;
  status: string;
}

export async function listMeetingsByClient(clientId: string): Promise<MeetingRow[]> {
  const result = await db.execute({
    sql: 'SELECT * FROM meetings WHERE client_id = ? ORDER BY meeting_date DESC',
    args: [clientId],
  });
  return result.rows as MeetingRow[];
}

export async function createMeeting(data: Partial<MeetingRow>): Promise<MeetingRow> {
  const result = await db.execute({
    sql: `INSERT INTO meetings (id, client_id, prospect_name, prospect_linkedin_url, meeting_date, status)
          VALUES (?, ?, ?, ?, ?, ?) RETURNING *`,
    args: [data.id, data.client_id, data.prospect_name, data.prospect_linkedin_url || null,
           data.meeting_date, data.status || 'scheduled'],
  });
  return result.rows[0] as MeetingRow;
}