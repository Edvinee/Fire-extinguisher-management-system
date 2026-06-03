import { useState } from 'react';
import { User, Lock, Key, Save } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../api/client';
import PasswordInput from '../components/PasswordInput';

function Section({ title, icon: Icon, children }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center gap-3 border-b border-slate-100 px-6 py-4">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-50">
          <Icon className="h-4 w-4 text-red-600" />
        </div>
        <h2 className="font-semibold text-slate-900">{title}</h2>
      </div>
      <div className="p-6">{children}</div>
    </div>
  );
}

function Alert({ type, message }) {
  const styles = {
    success: 'bg-emerald-50 border-emerald-200 text-emerald-700',
    error: 'bg-red-50 border-red-200 text-red-700',
  };
  return <div className={`rounded-lg border px-4 py-3 text-sm ${styles[type]}`}>{message}</div>;
}

const inputCls = 'w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20';

export default function Profile() {
  const { user, setUser } = useAuth();
  const [profile, setProfile] = useState({
    firstName: user?.firstName || '', lastName: user?.lastName || '', email: user?.email || '',
  });
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [resetEmail, setResetEmail] = useState(user?.email || '');
  const [profileMsg, setProfileMsg] = useState(null);
  const [passwordMsg, setPasswordMsg] = useState(null);
  const [resetMsg, setResetMsg] = useState(null);

  const saveProfile = async (e) => {
    e.preventDefault();
    setProfileMsg(null);
    try {
      const res = await api.put('/users/profile', profile);
      setUser(res.data.data);
      localStorage.setItem('fems_user', JSON.stringify(res.data.data));
      setProfileMsg({ type: 'success', text: 'Profile updated successfully' });
    } catch (err) {
      setProfileMsg({ type: 'error', text: err.response?.data?.message || 'Update failed' });
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    setPasswordMsg(null);
    if (passwords.newPassword !== passwords.confirm) {
      setPasswordMsg({ type: 'error', text: 'New passwords do not match' });
      return;
    }
    try {
      await api.put('/users/change-password', {
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      });
      setPasswordMsg({ type: 'success', text: 'Password changed successfully' });
      setPasswords({ currentPassword: '', newPassword: '', confirm: '' });
    } catch (err) {
      setPasswordMsg({ type: 'error', text: err.response?.data?.message || 'Password change failed' });
    }
  };

  const forgotPassword = async (e) => {
    e.preventDefault();
    setResetMsg(null);
    try {
      const res = await api.post('/auth/forgot-password', { email: resetEmail });
      const token = res.data.data?.resetToken;
      setResetMsg({
        type: 'success',
        text: token
          ? `Reset token: ${token.slice(0, 24)}... (in production, sent via email)`
          : res.data.message,
      });
    } catch (err) {
      setResetMsg({ type: 'error', text: err.response?.data?.message || 'Request failed' });
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Profile Settings</h1>
        <p className="text-slate-500">Manage your account information and security</p>
      </div>

      <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-red-100 text-xl font-bold text-red-700">
          {user?.firstName?.[0]}{user?.lastName?.[0]}
        </div>
        <div>
          <p className="font-semibold text-slate-900">{user?.firstName} {user?.lastName}</p>
          <p className="text-sm text-slate-500">{user?.email}</p>
          <span className="mt-1 inline-block rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-semibold text-red-700">{user?.role}</span>
        </div>
      </div>

      <Section title="Personal Information" icon={User}>
        {profileMsg && <div className="mb-4"><Alert type={profileMsg.type} message={profileMsg.text} /></div>}
        <form onSubmit={saveProfile} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">First Name</label>
              <input value={profile.firstName} onChange={(e) => setProfile({ ...profile, firstName: e.target.value })}
                className={inputCls} required />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Last Name</label>
              <input value={profile.lastName} onChange={(e) => setProfile({ ...profile, lastName: e.target.value })}
                className={inputCls} required />
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Email Address</label>
            <input type="email" value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })}
              className={inputCls} required />
          </div>
          <div className="flex justify-end">
            <button type="submit"
              className="flex items-center gap-2 rounded-lg bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700 transition-colors">
              <Save className="h-4 w-4" /> Save Changes
            </button>
          </div>
        </form>
      </Section>

      <Section title="Change Password" icon={Lock}>
        {passwordMsg && <div className="mb-4"><Alert type={passwordMsg.type} message={passwordMsg.text} /></div>}
        <form onSubmit={changePassword} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Current Password</label>
            <PasswordInput value={passwords.currentPassword}
              onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
              placeholder="••••••••" required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">New Password</label>
              <PasswordInput value={passwords.newPassword}
                onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
                placeholder="Min. 8 characters" required minLength={8} />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Confirm Password</label>
              <PasswordInput value={passwords.confirm}
                onChange={(e) => setPasswords({ ...passwords, confirm: e.target.value })}
                placeholder="Repeat password" required />
            </div>
          </div>
          <div className="flex justify-end">
            <button type="submit"
              className="flex items-center gap-2 rounded-lg bg-slate-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-900 transition-colors">
              <Lock className="h-4 w-4" /> Change Password
            </button>
          </div>
        </form>
      </Section>

      <Section title="Password Recovery" icon={Key}>
        {resetMsg && <div className="mb-4"><Alert type={resetMsg.type} message={resetMsg.text} /></div>}
        <p className="mb-4 text-sm text-slate-500">Generate a password reset token for a registered email address.</p>
        <form onSubmit={forgotPassword} className="flex gap-3">
          <input type="email" value={resetEmail} onChange={(e) => setResetEmail(e.target.value)}
            className={`${inputCls} flex-1`} placeholder="Email address" required />
          <button type="submit"
            className="shrink-0 rounded-lg border border-red-600 px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50 transition-colors">
            Request Reset
          </button>
        </form>
      </Section>
    </div>
  );
}
