import 'dotenv/config';
import app from './app.js';
import { connectDatabase } from '../shared/lib/db.js';
import { verifySmtpConnection, smtpReady } from '../shared/lib/email.js';

const PORT = process.env.PORT || 8080;

async function start() {
  try {
    await connectDatabase();
  } catch (err) {
    console.error('Database connection failed:', err.message);
    console.error('Check DATABASE_URL in backend/.env (PostgreSQL required)');
    process.exit(1);
  }

  if (smtpReady()) {
    try {
      const smtp = await verifySmtpConnection();
      console.log(smtp.message);
    } catch (err) {
      console.warn('SMTP configured but connection failed:', err.message);
    }
  } else {
    console.warn('SMTP not configured — verification emails will log to console');
  }

  app.listen(PORT, () => {
    console.log(`TZW FEMS API running on http://localhost:${PORT}`);
    console.log(`Swagger UI: http://localhost:${PORT}/api/docs`);
  });
}

start();
