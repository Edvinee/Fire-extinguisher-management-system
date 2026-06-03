import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Flame, CheckCircle, XCircle, Loader2 } from 'lucide-react';
import api from '../api/client';

async function verifyToken(token) {
  try {
    return await api.post('/auth/verify-email', { token });
  } catch (postErr) {
    if (postErr.response?.status !== 404) throw postErr;
    return api.get('/auth/verify-email', { params: { token } });
  }
}

export default function VerifyEmail() {
  const [params] = useSearchParams();
  const token = params.get('token')?.trim() || '';
  const [status, setStatus] = useState(token ? 'loading' : 'error');
  const [message, setMessage] = useState(
    token ? '' : 'Missing verification token. Use the full link from your email.',
  );
  const [email, setEmail] = useState('');
  const started = useRef(false);

  const applySuccess = (res) => {
    if (res.data.data?.email) {
      sessionStorage.setItem('fems_login_email', res.data.data.email);
      setEmail(res.data.data.email);
    }
    setStatus('success');
    setMessage(res.data.message || 'Email verified successfully.');
  };

  const applyError = (err) => {
    setStatus('error');
    const code = err.response?.data?.code;
    const httpStatus = err.response?.status;

    if (httpStatus === 404) {
      setMessage(
        'Verification API not found. Ensure the backend is running (npm run dev:microservices) and restart it after updates.',
      );
      return;
    }
    if (code === 'TOKEN_EXPIRED') {
      setMessage('This link has expired. Sign in and use “Resend verification email”, or register again.');
      return;
    }
    setMessage(
      err.response?.data?.message
        || 'Verification failed. Request a new link from the login page.',
    );
  };

  useEffect(() => {
    if (!token || started.current) return;
    started.current = true;

    verifyToken(token).then(applySuccess).catch(applyError);
  }, [token]);

  const retryVerify = async () => {
    if (!token) return;
    setStatus('loading');
    setMessage('');
    try {
      const res = await verifyToken(token);
      applySuccess(res);
    } catch (err) {
      applyError(err);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-lg">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-red-600">
          <Flame className="h-7 w-7 text-white" />
        </div>
        <h1 className="mt-4 text-xl font-bold text-slate-900">Email Verification</h1>

        {status === 'loading' && (
          <div className="mt-6">
            <Loader2 className="mx-auto h-12 w-12 animate-spin text-red-500" />
            <p className="mt-3 text-slate-600">Verifying your email…</p>
          </div>
        )}

        {status === 'success' && (
          <div className="mt-6">
            <CheckCircle className="mx-auto h-12 w-12 text-emerald-500" />
            <p className="mt-3 text-slate-600">{message}</p>
            {email && (
              <p className="mt-2 text-sm text-slate-500">
                You can sign in as <strong>{email}</strong>
              </p>
            )}
            <Link
              to="/login"
              className="mt-6 inline-block rounded-lg bg-red-600 px-6 py-2.5 font-semibold text-white hover:bg-red-700"
            >
              Sign in
            </Link>
          </div>
        )}

        {status === 'error' && (
          <div className="mt-6">
            <XCircle className="mx-auto h-12 w-12 text-red-500" />
            <p className="mt-3 text-slate-600">{message}</p>
            <p className="mt-2 text-xs text-slate-400">
              Link must open on <strong>http://localhost:5173</strong> with the frontend running.
            </p>
            <div className="mt-6 flex flex-col gap-2">
              {token && (
                <button
                  type="button"
                  onClick={retryVerify}
                  className="rounded-lg border border-red-600 px-6 py-2.5 font-semibold text-red-600 hover:bg-red-50"
                >
                  Try again
                </button>
              )}
              <Link
                to="/login"
                state={{ resend: true }}
                className="text-red-600 font-semibold hover:text-red-700"
              >
                Back to login (resend verification)
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
