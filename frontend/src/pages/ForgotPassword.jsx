import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Flame, Mail, AlertCircle, CheckCircle, ArrowLeft } from 'lucide-react';
import api from '../api/client';

export default function ForgotPassword() {
  const location = useLocation();
  const [email, setEmail] = useState(location.state?.email || '');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      const res = await api.post('/auth/forgot-password', { email });
      setSuccess(
        res.data.message
          || 'If an account exists for this email, you will receive a password reset link shortly.',
      );
    } catch (err) {
      if (!err.response) {
        setError('Cannot reach API. Start the backend on port 8080.');
      } else {
        setError(err.response?.data?.message || 'Could not send reset email. Try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-50 to-red-50 px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-xl">
        <Link
          to="/login"
          className="mb-6 inline-flex items-center gap-1 text-sm font-medium text-slate-600 hover:text-red-600"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to sign in
        </Link>

        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-600">
            <Flame className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Forgot password</h1>
            <p className="text-sm text-slate-500">We will email you a reset link</p>
          </div>
        </div>

        {error && (
          <div className="mt-4 flex items-center gap-2 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {error}
          </div>
        )}

        {success ? (
          <div className="mt-6 rounded-lg bg-emerald-50 px-4 py-4 text-sm text-emerald-900">
            <div className="flex gap-2">
              <CheckCircle className="h-5 w-5 shrink-0 text-emerald-600" />
              <div>
                <p className="font-medium">{success}</p>
                <p className="mt-2 text-emerald-700">
                  Check your inbox and spam folder for <strong>{email}</strong>.
                  The link expires in 1 hour.
                </p>
              </div>
            </div>
            <Link
              to="/login"
              state={{ email }}
              className="mt-4 inline-block font-semibold text-red-600 hover:text-red-700"
            >
              Return to sign in
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Email address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                  placeholder="you@example.com"
                  className="w-full rounded-lg border border-slate-300 py-2.5 pl-10 pr-4 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-red-600 py-3 font-semibold text-white hover:bg-red-700 disabled:opacity-60"
            >
              {loading ? 'Sending...' : 'Send reset link'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
