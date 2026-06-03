import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Flame, AlertCircle, CheckCircle } from 'lucide-react';
import api from '../api/client';
import PasswordInput from '../components/PasswordInput';

export default function ResetPassword() {
  const [params] = useSearchParams();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirm) {
      setError('Passwords do not match');
      return;
    }
    const token = params.get('token');
    if (!token) {
      setError('Invalid reset link');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await api.post('/auth/reset-password', { resetToken: token, newPassword: password });
      setDone(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Reset failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-lg">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-600">
            <Flame className="h-6 w-6 text-white" />
          </div>
          <h1 className="text-xl font-bold">Reset Password</h1>
        </div>

        {done ? (
          <div className="mt-6 text-center">
            <CheckCircle className="mx-auto h-12 w-12 text-emerald-500" />
            <p className="mt-3 text-slate-600">Password updated. You can sign in now.</p>
            <Link to="/login" className="mt-4 inline-block text-red-600 font-semibold">Sign in</Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {error && (
              <div className="flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
                <AlertCircle className="h-4 w-4" /> {error}
              </div>
            )}
            <PasswordInput value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8}
              placeholder="New password" />
            <PasswordInput value={confirm} onChange={(e) => setConfirm(e.target.value)} required
              placeholder="Confirm password" />
            <button type="submit" disabled={loading}
              className="w-full rounded-lg bg-red-600 py-2.5 font-semibold text-white disabled:opacity-60">
              {loading ? 'Saving...' : 'Reset password'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
