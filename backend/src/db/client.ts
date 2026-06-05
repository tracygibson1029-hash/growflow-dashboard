import { createClient } from '@libsql/client';

const url = process.env.TURSO_DATABASE_URL;
const authToken = process.env.TURSO_AUTH_TOKEN;

if (!url) {
  console.warn('[Turso DB] TURSO_DATABASE_URL not set. DB calls will fail until configured.');
}

let db: ReturnType<typeof createClient>;

try {
  db = createClient({
    url: url || 'http://localhost:8080',
    authToken: authToken || '',
  });
  console.log('[Turso DB] Client initialized');
} catch (error) {
  console.error('[Turso DB] Failed to initialize client:', error);
  // Provide a mock db for development without Turso
  db = createClient({
    url: 'http://localhost:8080',
    authToken: '',
  });
}

export default db;