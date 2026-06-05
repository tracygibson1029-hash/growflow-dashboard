import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import db from '../db/client.js';
import { generateToken, AuthPayload } from '../middleware/auth.js';

export interface UserRow {
  id: string;
  email: string;
  password_hash: string;
  name: string;
  company: string | null;
  linkedin_profile_url: string | null;
  role: string;
  created_at: string;
  last_login_at: string | null;
}

export async function registerUser(email: string, password: string, name: string, company?: string) {
  // Check if user already exists
  const existing = await db.execute({
    sql: 'SELECT id FROM users WHERE email = ?',
    args: [email.toLowerCase()],
  });
  if (existing.rows.length > 0) {
    throw new Error('A user with this email already exists');
  }

  const id = uuidv4();
  const passwordHash = await bcrypt.hash(password, 12);
  const clientId = uuidv4();

  // Create user
  await db.execute({
    sql: `INSERT INTO users (id, email, password_hash, name, company, role)
          VALUES (?, ?, ?, ?, ?, 'owner')`,
    args: [id, email.toLowerCase(), passwordHash, name, company || null],
  });

  // Create client tenant
  await db.execute({
    sql: `INSERT INTO clients (id, name, contact_email, status)
          VALUES (?, ?, ?, 'active')`,
    args: [clientId, company || `${name}'s Company`, email.toLowerCase()],
  });

  // Link user to client
  await db.execute({
    sql: `INSERT INTO user_clients (user_id, client_id, role) VALUES (?, ?, 'owner')`,
    args: [id, clientId],
  });

  const token = generateToken({ userId: id, clientId, role: 'owner' });

  return {
    token,
    user: { id, email: email.toLowerCase(), name, company: company || null, role: 'owner' },
  };
}

export async function loginUser(email: string, password: string) {
  const result = await db.execute({
    sql: 'SELECT * FROM users WHERE email = ?',
    args: [email.toLowerCase()],
  });

  const user = result.rows[0] as UserRow | null;
  if (!user) {
    throw new Error('Invalid email or password');
  }

  const valid = await bcrypt.compare(password, user.password_hash);
  if (!valid) {
    throw new Error('Invalid email or password');
  }

  // Get the client mapping
  const clientResult = await db.execute({
    sql: 'SELECT client_id, role FROM user_clients WHERE user_id = ?',
    args: [user.id],
  });
  const mapping = clientResult.rows[0] as { client_id: string; role: string } | null;

  const clientId = mapping?.client_id || '';
  const role = mapping?.role || 'member';

  // Update last login
  await db.execute({
    sql: "UPDATE users SET last_login_at = datetime('now') WHERE id = ?",
    args: [user.id],
  });

  const token = generateToken({ userId: user.id, clientId, role });

  return {
    token,
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      company: user.company,
      role: user.role,
      created_at: user.created_at,
      last_login_at: new Date().toISOString(),
    },
  };
}

export async function getUserById(userId: string) {
  const result = await db.execute({
    sql: 'SELECT id, email, name, company, linkedin_profile_url, role, created_at, last_login_at FROM users WHERE id = ?',
    args: [userId],
  });
  return result.rows[0] as Omit<UserRow, 'password_hash'> | null;
}