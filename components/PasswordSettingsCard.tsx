'use client';

import { CheckCircle2, Eye, EyeOff, KeyRound, Lock } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';

interface AccountUser {
  id: string;
  name: string;
  email: string;
  hasPassword: boolean;
}

export function PasswordSettingsCard() {
  const [user, setUser] = useState<AccountUser | null>(null);
  const [open, setOpen] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    let active = true;
    fetch('/api/auth/me', { credentials: 'include' })
      .then((res) => (res.ok ? res.json() : { user: null }))
      .then((data) => {
        if (!active || !data?.user) return;
        setUser(data.user as AccountUser);
        if (!data.user.hasPassword) setOpen(true);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  if (!user) return null;

  const isChangeMode = user.hasPassword;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (isChangeMode && !currentPassword) {
      setError('Enter your current password.');
      return;
    }
    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSaving(true);
    try {
      const endpoint = isChangeMode ? '/api/auth/change-password' : '/api/auth/set-password';
      const body = isChangeMode
        ? { currentPassword, newPassword, confirmPassword }
        : { password: newPassword, confirmPassword };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(body),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.error || 'Could not update password.');
        return;
      }

      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setUser((prev) => (prev ? { ...prev, hasPassword: true } : prev));
      setSuccess(isChangeMode ? 'Password changed successfully.' : 'Password set! You can now log in with email too.');
      setOpen(false);
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="mt-10 rounded-xl border border-[var(--color-line)] bg-[var(--color-paper)] p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--color-blush)] text-[var(--color-accent)]">
            <KeyRound className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-lg font-medium text-[var(--color-ink)]">
              {isChangeMode ? 'Account Password' : 'Set a Password'}
            </h2>
            <p className="text-xs text-[var(--color-muted)]">
              {isChangeMode
                ? `Signed in as ${user.email} · Password login is enabled.`
                : 'You signed in with Google. Add a password to also log in with email.'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setError('');
            setSuccess('');
            setOpen((prev) => !prev);
          }}
          className="rounded-md border border-[var(--color-line)] bg-[var(--color-canvas)] px-3.5 py-2 text-xs font-medium text-[var(--color-ink)] hover:bg-[var(--color-surface)] cursor-pointer"
        >
          {open ? 'Cancel' : isChangeMode ? 'Change Password' : 'Set Password'}
        </button>
      </div>

      {success && (
        <p className="mt-4 inline-flex items-center gap-1.5 rounded-md bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700">
          <CheckCircle2 className="h-4 w-4" />
          {success}
        </p>
      )}

      {open && (
        <form onSubmit={handleSubmit} className="mt-5 max-w-md space-y-3.5 border-t border-[var(--color-line)] pt-5">
          {isChangeMode && (
            <div>
              <label className="block text-xs font-medium text-[var(--color-muted)]">
                Current password
              </label>
              <div className="relative mt-1">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-muted)]" />
                <input
                  type={showPasswords ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full rounded-md border border-[var(--color-line)] bg-[var(--color-canvas)] py-2 pl-9 pr-10 text-sm focus:border-[var(--color-accent)] focus:outline-none"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-[var(--color-muted)]">
              {isChangeMode ? 'New password' : 'Password'}
            </label>
            <div className="relative mt-1">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-muted)]" />
              <input
                type={showPasswords ? 'text' : 'password'}
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full rounded-md border border-[var(--color-line)] bg-[var(--color-canvas)] py-2 pl-9 pr-10 text-sm focus:border-[var(--color-accent)] focus:outline-none"
              />
              <button
                type="button"
                aria-label={showPasswords ? 'Hide passwords' : 'Show passwords'}
                onClick={() => setShowPasswords((prev) => !prev)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[var(--color-muted)] hover:text-[var(--color-ink)] cursor-pointer"
              >
                {showPasswords ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--color-muted)]">
              Confirm {isChangeMode ? 'new password' : 'password'}
            </label>
            <div className="relative mt-1">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-muted)]" />
              <input
                type={showPasswords ? 'text' : 'password'}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter password"
                className="w-full rounded-md border border-[var(--color-line)] bg-[var(--color-canvas)] py-2 pl-9 pr-3 text-sm focus:border-[var(--color-accent)] focus:outline-none"
              />
            </div>
          </div>

          {error && (
            <p role="alert" className="rounded-md bg-[var(--color-blush)] px-3 py-2 text-xs font-medium text-[var(--color-accent)]">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="rounded-md bg-[var(--color-accent)] px-4 py-2 text-xs font-medium text-white hover:bg-[var(--color-accent-hover)] disabled:opacity-60 cursor-pointer"
          >
            {saving ? 'Saving...' : isChangeMode ? 'Update Password' : 'Save Password'}
          </button>
        </form>
      )}
    </section>
  );
}