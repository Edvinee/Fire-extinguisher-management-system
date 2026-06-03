import 'dotenv/config';
import { verifySmtpConnection, smtpReady } from '../src/lib/email.js';

if (!smtpReady()) {
  console.error('Set SMTP_HOST, SMTP_USER, and SMTP_PASS in backend/.env');
  process.exit(1);
}

verifySmtpConnection()
  .then((r) => { console.log(r.message); })
  .catch((e) => { console.error('SMTP failed:', e.message); process.exit(1); });
