import nodemailer from 'nodemailer';

const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';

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
  const from = process.env.SMTP_FROM || process.env.SMTP_USER;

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

export async function sendVerificationEmail(user, token) {
  const verifyUrl = `${frontendUrl}/verify-email?token=${token}`;
  const subject = 'Verify your TZW FEMS account';
  const text = `Hello ${user.firstName},\n\nVerify your email: ${verifyUrl}\n\nThis link expires in 24 hours.`;
  const html = `
    <div style="font-family:sans-serif;max-width:520px;margin:0 auto">
      <h2 style="color:#dc2626">TZW Fire Extinguisher Management</h2>
      <p>Hello <strong>${user.firstName}</strong>,</p>
      <p>Please verify your email address to activate your account.</p>
      <p><a href="${verifyUrl}" style="display:inline-block;background:#dc2626;color:#fff;padding:12px 24px;text-decoration:none;border-radius:8px">Verify Email</a></p>
      <p style="color:#64748b;font-size:12px">Or copy this link: ${verifyUrl}</p>
      <p style="color:#64748b;font-size:12px">Link expires in 24 hours.</p>
    </div>`;

  return sendMailSafe({ to: user.email, subject, html, text });
}

export async function sendPasswordResetEmail(user, token) {
  const resetUrl = `${frontendUrl}/reset-password?token=${token}`;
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
