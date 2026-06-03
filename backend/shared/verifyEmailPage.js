/** Self-contained email verification page served from the API (port 8080). */

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function pageShell(title, body) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(title)} — TZW FEMS</title>
  <style>
    * { box-sizing: border-box; }
    body { font-family: Inter, system-ui, sans-serif; margin: 0; min-height: 100vh; display: flex; align-items: center; justify-content: center; background: #f8fafc; padding: 1rem; }
    .card { max-width: 420px; width: 100%; background: #fff; border: 1px solid #e2e8f0; border-radius: 1rem; padding: 2rem; text-align: center; box-shadow: 0 10px 40px rgba(0,0,0,.08); }
    h1 { font-size: 1.25rem; color: #0f172a; margin: 0 0 .5rem; }
    p { color: #475569; font-size: .95rem; line-height: 1.5; margin: .75rem 0; }
    .logo { width: 48px; height: 48px; background: #dc2626; border-radius: 12px; margin: 0 auto 1rem; display: flex; align-items: center; justify-content: center; color: #fff; font-weight: 800; font-size: 1.1rem; }
    .btn { display: inline-block; margin-top: 1rem; padding: .75rem 1.5rem; background: #dc2626; color: #fff !important; text-decoration: none; border-radius: .5rem; font-weight: 600; }
    .btn:hover { background: #b91c1c; }
    .ok { color: #059669; font-size: 2.5rem; }
    .err { color: #dc2626; font-size: 2.5rem; }
    .spin { width: 40px; height: 40px; border: 3px solid #fecaca; border-top-color: #dc2626; border-radius: 50%; animation: spin .8s linear infinite; margin: 1rem auto; }
    @keyframes spin { to { transform: rotate(360deg); } }
  </style>
</head>
<body>
  <div class="card">
    <div class="logo">TZW</div>
    ${body}
  </div>
</body>
</html>`;
}

export function verifyEmailPageHtml(token, loginUrl) {
  const safeToken = escapeHtml(token);
  const safeLogin = escapeHtml(loginUrl);
  return pageShell(
    'Verify email',
    `<h1>Email verification</h1>
    <div id="status"><div class="spin"></div><p>Verifying your email…</p></div>
    <script>
      (function () {
        var token = ${JSON.stringify(token)};
        var loginUrl = ${JSON.stringify(loginUrl)};
        var el = document.getElementById('status');
        fetch('/api/v1/auth/verify-email', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token: token })
        })
          .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, data: d }; }); })
          .then(function (res) {
            if (res.ok && res.data.success) {
              el.innerHTML = '<div class="ok">✓</div><p><strong>' + (res.data.message || 'Verified!') + '</strong></p><p>You can sign in now.</p><a class="btn" href="' + loginUrl + '">Sign in</a>';
            } else {
              el.innerHTML = '<div class="err">✕</div><p>' + (res.data.message || 'Verification failed') + '</p><a class="btn" href="' + loginUrl + '">Back to sign in</a>';
            }
          })
          .catch(function () {
            el.innerHTML = '<div class="err">✕</div><p>Could not reach the server. Start the backend (npm run dev:microservices).</p><a class="btn" href="' + loginUrl + '">Sign in</a>';
          });
      })();
    </script>`,
  );
}

export function verifyEmailErrorHtml(message, loginUrl) {
  return pageShell(
    'Verify email',
    `<div class="err">✕</div>
    <h1>Verification problem</h1>
    <p>${escapeHtml(message)}</p>
    <a class="btn" href="${escapeHtml(loginUrl)}">Sign in</a>`,
  );
}

export function mountEmailVerificationPage(app) {
  const frontend = (process.env.FRONTEND_URL || 'http://localhost:5173').replace(/\/$/, '');
  const loginUrl = `${frontend}/login`;

  app.get('/verify-email', (req, res) => {
    const token = String(req.query.token || '').trim();
    if (!token) {
      return res.status(400).type('html').send(
        verifyEmailErrorHtml('Missing verification token in the link.', loginUrl),
      );
    }
    res.type('html').send(verifyEmailPageHtml(token, loginUrl));
  });
}

export function proxyPathRewrite(route) {
  return (pathname) => {
    if (pathname.startsWith(route)) return pathname;
    return `${route}${pathname.startsWith('/') ? pathname : `/${pathname}`}`;
  };
}
