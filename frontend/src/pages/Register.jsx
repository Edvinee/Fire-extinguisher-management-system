import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Flame, AlertCircle, Mail, CheckCircle, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import PasswordInput from '../components/PasswordInput';

export default function Register() {
  const [form, setForm] = useState({
    firstName: '', lastName: '', email: '', password: '', confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [done, setDone] = useState(null);
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    setError('');
    setDone(null);
    setLoading(true);
    try {
      const res = await register({
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email,
        password: form.password,
      });
      const payload = res && typeof res === 'object' ? res : {};
      const email = form.email;
      sessionStorage.setItem('fems_login_email', email);
      setDone({
        message: payload.message || 'Account created successfully.',
        email,
        verifyLink: payload.data?.verificationLink || '',
        emailSent: payload.data?.emailSent !== false,
      });
    } catch (err) {
      const data = err.response?.data;
      const msg = data?.message
        || data?.errors?.map((e) => e.msg).join('; ')
        || (err.code === 'ECONNABORTED' ? 'Request timed out. Is the backend running on port 8080?' : null)
        || (err.message === 'Network Error' ? 'Cannot reach the API. Start the backend (npm run dev:microservices).' : null)
        || 'Registration failed. Please try again.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  if (done) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-50 to-red-50 px-4 py-12">
        <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-8 shadow-xl text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100">
            <CheckCircle className="h-8 w-8 text-emerald-600" />
          </div>
          <h1 className="mt-4 text-2xl font-bold text-slate-900">Account created</h1>
          <p className="mt-2 text-slate-600">{done.message}</p>
          <div className="mt-6 rounded-lg bg-emerald-50 px-4 py-4 text-left text-sm text-emerald-900">
            <div className="flex gap-2">
              <Mail className="h-5 w-5 shrink-0 text-emerald-600" />
              <div>
                {done.emailSent ? (
                  <p>
                    We sent a verification email to <strong>{done.email}</strong>.
                    Open it and click <strong>Verify Email</strong> (check spam too).
                  </p>
                ) : (
                  <p>
                    Email could not be sent. Use the link below to verify <strong>{done.email}</strong>.
                  </p>
                )}
              </div>
            </div>
            {done.verifyLink && (
              <a
                href={done.verifyLink}
                className="mt-3 inline-block w-full break-all rounded-lg bg-white px-3 py-2 text-center text-sm font-semibold text-red-600 ring-1 ring-emerald-200 hover:bg-emerald-100"
              >
                Open verification link
              </a>
            )}
          </div>
          <Link
            to="/login"
            className="mt-6 inline-block w-full rounded-lg bg-red-600 py-3 font-semibold text-white hover:bg-red-700"
          >
            Go to sign in
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-50 to-red-50 px-4 py-12">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-8 shadow-xl">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-600">
            <Flame className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Create account</h1>
            <p className="text-sm text-slate-500">Join TZW Fire Extinguisher Management</p>
          </div>
        </div>

        {error && (
          <div className="mb-4 flex items-start gap-2 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">First Name</label>
              <input name="firstName" value={form.firstName} onChange={handleChange} required disabled={loading}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 disabled:bg-slate-50" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Last Name</label>
              <input name="lastName" value={form.lastName} onChange={handleChange} required disabled={loading}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 disabled:bg-slate-50" />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Email</label>
            <input name="email" type="email" value={form.email} onChange={handleChange} required disabled={loading}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 disabled:bg-slate-50" />
            <p className="mt-1 text-xs text-slate-500">Use a real inbox you can open (Gmail works best).</p>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Password</label>
            <PasswordInput name="password" value={form.password} onChange={handleChange} required minLength={8} disabled={loading} />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Confirm Password</label>
            <PasswordInput name="confirmPassword" value={form.confirmPassword} onChange={handleChange} required disabled={loading} />
          </div>
          <button type="submit" disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-red-600 py-3 font-semibold text-white hover:bg-red-700 disabled:opacity-60">
            {loading ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                Creating account…
              </>
            ) : (
              'Register'
            )}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-red-600">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
