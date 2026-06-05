import 'dotenv/config';
import app from './app.js';

const PORT = parseInt(process.env.PORT || '3001', 10);

app.listen(PORT, '0.0.0.0', () => {
  console.log(`[GrowFlow API] Server running on http://0.0.0.0:${PORT}`);
  console.log(`[GrowFlow API] Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`[GrowFlow API] Turso DB: ${process.env.TURSO_DATABASE_URL ? 'configured' : 'NOT CONFIGURED'}`);
});