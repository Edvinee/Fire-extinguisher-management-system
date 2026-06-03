export { mountEmailVerificationPage, proxyPathRewrite } from './verifyEmailPage.js';

/** Password reset still uses the React app. */
export function mountFrontendRedirects(app) {
  const frontend = (process.env.FRONTEND_URL || 'http://localhost:5173').replace(/\/$/, '');

  app.get('/reset-password', (req, res) => {
    const qs = new URLSearchParams(req.query).toString();
    res.redirect(302, `${frontend}/reset-password${qs ? `?${qs}` : ''}`);
  });
}
