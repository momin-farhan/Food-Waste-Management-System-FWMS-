import { useState } from 'react';
import toast from 'react-hot-toast';
import { Loader2, LogOut, Monitor, Moon, Save, Sun } from 'lucide-react';
import { useAuth } from '../context/authState';
import { useTheme } from '../context/themeState';
import { getErrorMessage, updateAdminMe } from '../services/api';

export default function Profile() {
  const { account, setAccount, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const [name, setName] = useState(account?.name || '');
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    if (saving || !name.trim()) return;
    setSaving(true);
    try {
      const updated = await updateAdminMe({ name: name.trim() });
      setAccount(updated);
      toast.success('Profile updated.');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold sm:text-3xl">Administrator Profile</h1>
        <p className="text-sm admin-muted">
          Manage your display name, theme preference, and active session.
        </p>
      </div>

      <form onSubmit={handleSave} className="admin-card space-y-5 p-6 sm:p-8">
        <h2 className="text-lg font-bold">Account Details</h2>

        <div>
          <label htmlFor="profile-name" className="mb-1.5 block text-sm font-semibold">
            Display Name *
          </label>
          <input
            id="profile-name"
            type="text"
            required
            maxLength={60}
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="admin-input"
          />
        </div>

        <div>
          <label htmlFor="profile-email" className="mb-1.5 block text-sm font-semibold">
            Sign-In Email
          </label>
          <input
            id="profile-email"
            type="email"
            readOnly
            value={account?.email || ''}
            className="admin-input opacity-75"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#12674E] px-5 py-2 text-sm font-bold text-white hover:bg-[#123D34] disabled:opacity-60"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Save className="h-4 w-4" aria-hidden="true" />}
          <span>{saving ? 'Saving...' : 'Save Profile'}</span>
        </button>
      </form>

      <div className="admin-card space-y-4 p-6 sm:p-8">
        <h2 className="text-lg font-bold">Appearance</h2>
        <p className="text-sm admin-muted">Choose Light, Dark, or follow your OS preference.</p>
        <div className="grid grid-cols-3 gap-3">
          {[
            { id: 'system', label: 'System', icon: Monitor },
            { id: 'light', label: 'Light', icon: Sun },
            { id: 'dark', label: 'Dark', icon: Moon },
          ].map((opt) => {
            const Icon = opt.icon;
            const active = theme === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={active}
                onClick={() => setTheme(opt.id)}
                className={`flex min-h-[48px] items-center justify-center gap-2 rounded-xl border text-sm font-semibold transition ${
                  active
                    ? 'border-[#12674E] bg-[#123D34] text-[#DEF68D]'
                    : 'admin-border hover:bg-black/5'
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="admin-card flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-bold">Session Security</h2>
          <p className="text-sm admin-muted">
            Signing out clears your HttpOnly session cookie and invalidates the server-side token.
          </p>
        </div>
        <button
          type="button"
          onClick={logout}
          className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl bg-red-500/15 px-5 py-2 text-sm font-bold text-[#EF4444] hover:bg-red-500/25"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );
}
