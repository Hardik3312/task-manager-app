import { useState } from 'react';
import { useAuthContext } from '../context/AuthContext';
import { authService } from '../services/authService';
import { getInitials } from '../utils/helpers';
import toast from 'react-hot-toast';

const Section = ({ title, desc, children }) => (
  <div className="card p-6 space-y-5">
    <div className="pb-4 border-b border-white/5">
      <h3 className="font-display font-bold text-white text-lg">{title}</h3>
      {desc && <p className="text-slate-500 text-sm mt-1">{desc}</p>}
    </div>
    {children}
  </div>
);

const Settings = () => {
  const { user, updateUser, logout } = useAuthContext();

  const [profileForm, setProfileForm] = useState({ name: user?.name || '', avatar: user?.avatar || '' });
  const [pwForm, setPwForm]           = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPw, setSavingPw]           = useState(false);
  const [showPw, setShowPw]               = useState(false);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    if (!profileForm.name.trim()) { toast.error('Name is required'); return; }
    setSavingProfile(true);
    try {
      const res = await authService.updateProfile(profileForm);
      updateUser(res.data.user);
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.message || 'Failed to update profile');
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePwSave = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirmPassword) { toast.error('Passwords do not match'); return; }
    if (pwForm.newPassword.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    setSavingPw(true);
    try {
      await authService.changePassword({ currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword });
      toast.success('Password changed!');
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.message || 'Failed to change password');
    } finally {
      setSavingPw(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-12 animate-fade-in">
      <div>
        <h2 className="font-display text-2xl font-bold text-white">Settings</h2>
        <p className="text-slate-500 text-sm mt-1">Manage your account preferences</p>
      </div>

      {/* Profile */}
      <Section title="Profile" desc="Update your display name and avatar">
        <form onSubmit={handleProfileSave} className="space-y-5">
          {/* Avatar preview */}
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center text-white text-xl font-bold font-display shadow-lg shadow-blue-500/20">
              {getInitials(profileForm.name || user?.name)}
            </div>
            <div>
              <p className="text-sm font-semibold text-white">{user?.name}</p>
              <p className="text-xs text-slate-500 font-mono">{user?.email}</p>
              <span className="mt-1 inline-block text-[10px] px-2 py-0.5 rounded-md bg-blue-500/10 border border-blue-500/20 text-blue-400 font-semibold capitalize">
                {user?.role}
              </span>
            </div>
          </div>

          <div>
            <label className="label">Display Name</label>
            <input
              type="text"
              value={profileForm.name}
              onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
              className="input"
              minLength={2}
              maxLength={50}
              required
            />
          </div>

          <div>
            <label className="label">Avatar URL <span className="text-slate-600 normal-case font-normal tracking-normal">(optional)</span></label>
            <input
              type="url"
              value={profileForm.avatar}
              onChange={(e) => setProfileForm({ ...profileForm, avatar: e.target.value })}
              className="input font-mono text-xs"
              placeholder="https://..."
            />
          </div>

          <button type="submit" disabled={savingProfile} className="btn btn-primary btn-md">
            {savingProfile ? (
              <span className="flex items-center gap-2">
                <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Saving…
              </span>
            ) : 'Save Profile'}
          </button>
        </form>
      </Section>

      {/* Password */}
      <Section title="Change Password" desc="Use a strong password you haven't used before">
        <form onSubmit={handlePwSave} className="space-y-4">
          <div>
            <label className="label">Current Password</label>
            <input
              type={showPw ? 'text' : 'password'}
              value={pwForm.currentPassword}
              onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
              className="input"
              required
              autoComplete="current-password"
            />
          </div>
          <div>
            <label className="label">New Password</label>
            <input
              type={showPw ? 'text' : 'password'}
              value={pwForm.newPassword}
              onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
              className="input"
              minLength={6}
              required
              autoComplete="new-password"
            />
          </div>
          <div>
            <label className="label">Confirm New Password</label>
            <input
              type={showPw ? 'text' : 'password'}
              value={pwForm.confirmPassword}
              onChange={(e) => setPwForm({ ...pwForm, confirmPassword: e.target.value })}
              className="input"
              minLength={6}
              required
              autoComplete="new-password"
            />
          </div>
          <label className="flex items-center gap-2 cursor-pointer select-none w-fit">
            <input type="checkbox" checked={showPw} onChange={(e) => setShowPw(e.target.checked)} className="rounded" />
            <span className="text-xs text-slate-500">Show passwords</span>
          </label>
          <button type="submit" disabled={savingPw} className="btn btn-primary btn-md">
            {savingPw ? (
              <span className="flex items-center gap-2">
                <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Changing…
              </span>
            ) : 'Change Password'}
          </button>
        </form>
      </Section>

      {/* Danger zone */}
      <Section title="Danger Zone" desc="Irreversible actions — proceed with caution">
        <div className="flex items-center justify-between p-4 bg-red-500/5 border border-red-500/15 rounded-xl">
          <div>
            <p className="text-sm font-semibold text-red-400">Sign out of all sessions</p>
            <p className="text-xs text-slate-500 mt-0.5">This will log you out immediately</p>
          </div>
          <button
            onClick={logout}
            className="btn btn-danger btn-sm"
          >
            Sign Out
          </button>
        </div>
      </Section>
    </div>
  );
};

export default Settings;
