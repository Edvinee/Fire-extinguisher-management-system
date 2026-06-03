import nodemailer from 'nodemailer';

const frontendUrl = (process.env.FRONTEND_URL || 'http://localhost:5173').replace(/\/$/, '');
/** Links in emails use the API host so verification works without the Vite dev server. */
const verifyBaseUrl = (process.env.VERIFY_BASE_URL || process.env.API_PUBLIC_URL || 'http://localhost:8080').replace(/\/$/, '');

function getFromAddress() {
  const from = process.env.SMTP_FROM;
  const user = process.env.SMTP_USER;
  if (from && /@/.test(from)) return from;
  if (user) return `TZW FEMS <${user}>`;
  return from || user || 'noreply@tzw.ltd';
}

function isSmtpConfigured() {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
}

function createTransport() {
  if (!isSmtpConfigured()) return null;

  const port = Number(process.env.SMTP_PORT || 587);
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: process.env.SMTP_SECURE === 'true' || port === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
  });
}

const transporter = createTransport();

export function smtpReady() {
  return Boolean(transporter);
}

async function sendMail({ to, subject, html, text }) {
  const from = getFromAddress();

  if (!transporter) {
    console.warn('[email] SMTP not configured — email not sent');
    console.warn(`[email] To: ${to}\nSubject: ${subject}\n${text || html}`);
    return { sent: false, devMode: true };
  }

  await transporter.sendMail({ from, to, subject, html, text });
  return { sent: true, devMode: false };
}

export async function sendMailSafe(options) {
  try {
    return await sendMail(options);
  } catch (err) {
    console.error('[email] send failed:', err.message);
    return { sent: false, devMode: true, error: err.message };
  }
}

export function buildVerificationUrl(token) {
  return `${verifyBaseUrl}/verify-email?token=${encodeURIComponent(token)}`;
}

export async function sendVerificationEmail(user, token) {
  const verifyUrl = buildVerificationUrl(token);
  const subject = 'Verify your TZW FEMS account';
  const text = `Hello ${user.firstName},\n\nVerify your email: ${verifyUrl}\n\nThis link expires in 24 hours.`;
  const html = `
    <div style="font-family:sans-serif;max-width:520px;margin:0 auto">
      <h2 style="color:#dc2626">TZW Fire Extinguisher Management</h2>
      <p>Hello <strong>${user.firstName}</strong>,</p>
      <p>Please verify your email address to activate your account.</p>
      <p><a href="${verifyUrl}" style="display:inline-block;background:#dc2626;color:#fff;padding:12px 24px;text-decoration:none;border-radius:8px">Verify Email</a></p>
      <p style="color:#64748b;font-size:12px">Open this link in your browser (frontend must be running):<br/><a href="${verifyUrl}">${verifyUrl}</a></p>
      <p style="color:#64748b;font-size:12px">Link expires in 24 hours.</p>
    </div>`;

  return sendMailSafe({ to: user.email, subject, html, text });
}

export function buildPasswordResetUrl(token) {
  return `${frontendUrl}/reset-password?token=${encodeURIComponent(token)}`;
}

export async function sendPasswordResetEmail(user, token) {
  const resetUrl = buildPasswordResetUrl(token);
  const subject = 'Reset your TZW FEMS password';
  const text = `Reset your password: ${resetUrl}\n\nExpires in 1 hour.`;
  const html = `
    <div style="font-family:sans-serif;max-width:520px;margin:0 auto">
      <h2 style="color:#dc2626">Password Reset</h2>
      <p>Hello <strong>${user.firstName}</strong>,</p>
      <p><a href="${resetUrl}" style="display:inline-block;background:#dc2626;color:#fff;padding:12px 24px;text-decoration:none;border-radius:8px">Reset Password</a></p>
      <p style="color:#64748b;font-size:12px">${resetUrl}</p>
    </div>`;

  return sendMailSafe({ to: user.email, subject, html, text });
}

export async function verifySmtpConnection() {
  if (!transporter) return { ok: false, message: 'SMTP not configured' };
  await transporter.verify();
  return { ok: true, message: 'SMTP connection successful' };
}
