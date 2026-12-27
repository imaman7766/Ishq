'use client';

import { ArrowLeft, Eye, EyeOff, Lock, Mail, User } from 'lucide-react';
import { FormEvent, useState } from 'react';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
}

interface LoginPageProps {
  onBackHome: () => void;
  onAuthSuccess?: (user: AuthUser, mode: 'login' | 'signup') => void;
  onSuccessToast?: (message: string) => void;
}

type AuthMode = 'login' | 'signup';

export function LoginPage({ onBackHome, onAuthSuccess, onSuccessToast }: LoginPageProps) {
  const [mode, setMode] = useState<AuthMode>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setError(null);
    setStatusMessage(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setStatusMessage(null);

    const trimmedEmail = email.trim();
    if (mode === 'signup' && name.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const endpoint = mode === 'login' ? '/api/auth/login' : '/api/auth/signup';
      const payload =
        mode === 'login'
          ? { email: trimmedEmail, password, rememberMe }
          : { name: name.trim(), email: trimmedEmail, password };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.error || 'Something went wrong. Please try again.');
        return;
      }

      const signedInUser = data.user as AuthUser;
      const msg =
        mode === 'login'
          ? `Welcome back, ${signedInUser.name.split(' ')[0]}.`
          : `Account created. Welcome, ${signedInUser.name.split(' ')[0]}!`;
      setStatusMessage(msg);
      onSuccessToast?.(msg);
      onAuthSuccess?.(signedInUser, mode);
    } catch {
      setError('Could not reach the server. Please check your connection and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-6xl items-center px-6 py-12 md:py-16">
      <div className="grid w-full overflow-hidden rounded-xl border border-[var(--color-line)] bg-[var(--color-paper)] shadow-sm lg:grid-cols-12">
        <div className="relative hidden flex-col justify-between overflow-hidden bg-[var(--color-surface)] lg:col-span-5 lg:flex">
          <img
            src="/assets/images/template_proposal_letter_1798350707393.jpg"
            alt="Wax-sealed envelope beside a warm twilight digital wish card"
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#171316]/85 via-[#171316]/35 to-[#171316]/25" />

          <div className="relative z-10 p-8">
            <p className="font-display text-2xl font-semibold tracking-tight text-white">Ishq</p>
          </div>

          <div className="relative z-10 p-8 text-white">
            <p className="font-display text-2xl font-medium leading-snug text-balance">
              Keep every wish you craft in one quiet place.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-white/80">
              Save drafts, revisit private links, and manage templates across birthdays,
              anniversaries, proposals, and everyday notes.
            </p>
          </div>
        </div>

        <div className="flex flex-col justify-center p-7 sm:p-10 lg:col-span-7 lg:p-14">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex w-fit items-center gap-1.5 text-xs font-medium text-[var(--color-muted)] transition-colors hover:text-[var(--color-ink)] cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Home
          </button>

          <div className="mt-7 max-w-md">
            <p className="text-sm font-medium text-[var(--color-accent)]">
              {mode === 'login' ? 'Welcome back' : 'Start with Ishq'}
            </p>
            <h1 className="font-display mt-2 text-3xl font-medium tracking-tight text-[var(--color-ink)] sm:text-4xl">
              {mode === 'login' ? 'Log in to your account' : 'Create your account'}
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-[var(--color-muted)]">
              {mode === 'login'
                ? 'Access your saved wishes, drafts, and private sharing links.'
                : 'Sign up to save templates and return to your digital wishes anytime.'}
            </p>

            <div
              className="mt-7 grid grid-cols-2 rounded-lg bg-[var(--color-surface)] p-1"
              role="tablist"
              aria-label="Authentication mode"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'login'}
                onClick={() => switchMode('login')}
                className={`rounded-md py-2 text-xs font-medium transition-colors cursor-pointer ${
                  mode === 'login'
                    ? 'bg-[var(--color-paper)] text-[var(--color-ink)] shadow-sm'
                    : 'text-[var(--color-muted)] hover:text-[var(--color-ink)]'
                }`}
              >
                Log in
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'signup'}
                onClick={() => switchMode('signup')}
                className={`rounded-md py-2 text-xs font-medium transition-colors cursor-pointer ${
                  mode === 'signup'
                    ? 'bg-[var(--color-paper)] text-[var(--color-ink)] shadow-sm'
                    : 'text-[var(--color-muted)] hover:text-[var(--color-ink)]'
                }`}
              >
                Create account
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
              {mode === 'signup' && (
                <div>
                  <label
                    htmlFor="auth-name"
                    className="block text-xs font-medium text-[var(--color-muted)]"
                  >
                    Full name
                  </label>
                  <div className="relative mt-1.5">
                    <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-muted)]" />
                    <input
                      id="auth-name"
                      type="text"
                      autoComplete="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Aman Kumar"
                      className="w-full rounded-md border border-[var(--color-line)] bg-[var(--color-canvas)] py-2.5 pl-9 pr-3.5 text-sm text-[var(--color-ink)] focus:border-[var(--color-accent)] focus:bg-[var(--color-paper)] focus:outline-none"
                    />
                  </div>
                </div>
              )}

              <div>
                <label
                  htmlFor="auth-email"
                  className="block text-xs font-medium text-[var(--color-muted)]"
                >
                  Email address
                </label>
                <div className="relative mt-1.5">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-muted)]" />
                  <input
                    id="auth-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-md border border-[var(--color-line)] bg-[var(--color-canvas)] py-2.5 pl-9 pr-3.5 text-sm text-[var(--color-ink)] focus:border-[var(--color-accent)] focus:bg-[var(--color-paper)] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="auth-password"
                  className="block text-xs font-medium text-[var(--color-muted)]"
                >
                  Password
                </label>
                <div className="relative mt-1.5">
                  <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-muted)]" />
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    className="w-full rounded-md border border-[var(--color-line)] bg-[var(--color-canvas)] py-2.5 pl-9 pr-10 text-sm text-[var(--color-ink)] focus:border-[var(--color-accent)] focus:bg-[var(--color-paper)] focus:outline-none"
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-[var(--color-muted)] hover:text-[var(--color-ink)] cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {mode === 'login' && (
                <div className="flex items-center justify-between gap-3 pt-0.5 text-xs">
                  <label className="inline-flex items-center gap-2 text-[var(--color-muted)] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="h-3.5 w-3.5 rounded border-[var(--color-line)] accent-[var(--color-accent)]"
                    />
                    Remember me
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setStatusMessage('Password reset email can be added when SMTP is configured.')
                    }
                    className="font-medium text-[var(--color-accent)] hover:underline underline-offset-4 cursor-pointer"
                  >
                    Forgot password?
                  </button>
                </div>
              )}

              {error && (
                <p
                  role="alert"
                  className="rounded-md border border-[var(--color-accent)]/30 bg-[var(--color-blush)] px-3.5 py-2.5 text-xs font-medium text-[var(--color-accent)]"
                >
                  {error}
                </p>
              )}

              {statusMessage && (
                <p
                  role="status"
                  className="rounded-md border border-[var(--color-line)] bg-[var(--color-surface)] px-3.5 py-2.5 text-xs leading-relaxed text-[var(--color-ink)]"
                >
                  {statusMessage}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-md bg-[var(--color-accent)] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[var(--color-accent-hover)] disabled:opacity-60 cursor-pointer"
              >
                {submitting
                  ? 'Please wait...'
                  : mode === 'login'
                    ? 'Log in'
                    : 'Create account'}
              </button>
            </form>

            <p className="mt-6 text-center text-xs text-[var(--color-muted)]">
              {mode === 'login' ? 'New to Ishq? ' : 'Already have an account? '}
              <button
                type="button"
                onClick={() => switchMode(mode === 'login' ? 'signup' : 'login')}
                className="font-medium text-[var(--color-ink)] underline underline-offset-4 hover:text-[var(--color-accent)] cursor-pointer"
              >
                {mode === 'login' ? 'Create an account' : 'Log in instead'}
              </button>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}