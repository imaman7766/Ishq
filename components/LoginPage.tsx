'use client';

import { ArrowLeft, CheckCircle2, Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { FormEvent, useCallback, useEffect, useRef, useState } from 'react';

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (options: {
            client_id: string;
            callback: (response: { credential?: string }) => void;
            ux_mode?: 'popup' | 'redirect';
            use_fedcm_for_prompt?: boolean;
          }) => void;
          renderButton: (
            parent: HTMLElement,
            options: {
              theme?: 'outline' | 'filled_blue' | 'filled_black';
              size?: 'large' | 'medium' | 'small';
              text?: 'signin_with' | 'signup_with' | 'continue_with' | 'signin';
              shape?: 'rectangular' | 'pill';
              width?: number;
            }
          ) => void;
        };
      };
    };
  }
}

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

export function LoginPage({ onBackHome, onAuthSuccess, onSuccessToast }: LoginPageProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  const [pendingGoogleUser, setPendingGoogleUser] = useState<AuthUser | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const googleButtonRef = useRef<HTMLDivElement | null>(null);

  const googleClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

  const handleGoogleCredential = useCallback(
    async (credential?: string) => {
      if (!credential) {
        setError('Google sign-in was cancelled. Please try again.');
        return;
      }

      setError(null);
      setStatusMessage(null);
      setGoogleLoading(true);
      try {
        const res = await fetch('/api/auth/google', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ credential }),
        });

        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          setError(data?.error || 'Google sign-in failed. Please try again.');
          return;
        }

        const signedInUser = data.user as AuthUser;
        if (data?.needsPassword) {
          setPendingGoogleUser(signedInUser);
          return;
        }

        const msg = `Welcome back, ${signedInUser.name.split(' ')[0]}!`;
        setStatusMessage(msg);
        onSuccessToast?.(msg);
        onAuthSuccess?.(signedInUser, 'login');
      } catch {
        setError('Could not reach the server. Please try again.');
      } finally {
        setGoogleLoading(false);
      }
    },
    [onAuthSuccess, onSuccessToast]
  );

  const googleCallbackRef = useRef(handleGoogleCredential);
  const gsiInitializedRef = useRef(false);

  useEffect(() => {
    googleCallbackRef.current = handleGoogleCredential;
  }, [handleGoogleCredential]);

  useEffect(() => {
    if (pendingGoogleUser || !googleClientId || !googleButtonRef.current) return;

    const renderGoogleButton = () => {
      if (!window.google?.accounts?.id || !googleButtonRef.current) return;

      if (!gsiInitializedRef.current) {
        window.google.accounts.id.initialize({
          client_id: googleClientId,
          ux_mode: 'popup',
          use_fedcm_for_prompt: true,
          callback: (response) => {
            void googleCallbackRef.current(response.credential);
          },
        });
        gsiInitializedRef.current = true;
      }

      googleButtonRef.current.innerHTML = '';
      window.google.accounts.id.renderButton(googleButtonRef.current, {
        theme: 'outline',
        size: 'large',
        text: 'continue_with',
        shape: 'rectangular',
        width: Math.min(380, googleButtonRef.current.clientWidth || 320),
      });
    };

    const existingScript = document.getElementById('google-gsi-client');
    if (existingScript) {
      if (window.google?.accounts?.id) {
        renderGoogleButton();
      } else {
        existingScript.addEventListener('load', renderGoogleButton, { once: true });
      }
      return;
    }

    const script = document.createElement('script');
    script.id = 'google-gsi-client';
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = renderGoogleButton;
    document.head.appendChild(script);
  }, [googleClientId, pendingGoogleUser]);

  const handleSetPassword = async (e: FormEvent) => {
    e.preventDefault();
    if (!pendingGoogleUser) return;

    setError(null);
    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSavingPassword(true);
    try {
      const res = await fetch('/api/auth/set-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ password: newPassword, confirmPassword }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.error || 'Could not save password.');
        return;
      }

      const msg = `Password saved! Welcome, ${pendingGoogleUser.name.split(' ')[0]}.`;
      onSuccessToast?.(msg);
      onAuthSuccess?.(pendingGoogleUser, 'signup');
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setSavingPassword(false);
    }
  };

  const handleSkipPassword = () => {
    if (!pendingGoogleUser) return;
    const msg = `Welcome, ${pendingGoogleUser.name.split(' ')[0]}!`;
    onSuccessToast?.(msg);
    onAuthSuccess?.(pendingGoogleUser, 'signup');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setStatusMessage(null);

    const trimmedEmail = email.trim();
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
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email: trimmedEmail, password, rememberMe }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.error || 'Invalid email or password.');
        return;
      }

      const signedInUser = data.user as AuthUser;
      const msg = `Welcome back, ${signedInUser.name.split(' ')[0]}.`;
      setStatusMessage(msg);
      onSuccessToast?.(msg);
      onAuthSuccess?.(signedInUser, 'login');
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

          {pendingGoogleUser ? (
            <div className="mt-7 max-w-md">
              <div className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                <CheckCircle2 className="h-4 w-4" />
                Verified via Google · {pendingGoogleUser.email}
              </div>
              <h1 className="font-display mt-3 text-3xl font-medium tracking-tight text-[var(--color-ink)]">
                Create a password
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-[var(--color-muted)]">
                Optional: set a password so you can also log in directly with your email and password anytime.
              </p>

              <form onSubmit={handleSetPassword} className="mt-6 space-y-4" noValidate>
                <div>
                  <label
                    htmlFor="new-password"
                    className="block text-xs font-medium text-[var(--color-muted)]"
                  >
                    New password
                  </label>
                  <div className="relative mt-1.5">
                    <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-muted)]" />
                    <input
                      id="new-password"
                      type={showNewPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="At least 6 characters"
                      className="w-full rounded-md border border-[var(--color-line)] bg-[var(--color-canvas)] py-2.5 pl-9 pr-10 text-sm text-[var(--color-ink)] focus:border-[var(--color-accent)] focus:bg-[var(--color-paper)] focus:outline-none"
                    />
                    <button
                      type="button"
                      aria-label={showNewPassword ? 'Hide password' : 'Show password'}
                      onClick={() => setShowNewPassword((prev) => !prev)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-[var(--color-muted)] hover:text-[var(--color-ink)] cursor-pointer"
                    >
                      {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="confirm-password"
                    className="block text-xs font-medium text-[var(--color-muted)]"
                  >
                    Confirm password
                  </label>
                  <div className="relative mt-1.5">
                    <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-muted)]" />
                    <input
                      id="confirm-password"
                      type={showNewPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter password"
                      className="w-full rounded-md border border-[var(--color-line)] bg-[var(--color-canvas)] py-2.5 pl-9 pr-3.5 text-sm text-[var(--color-ink)] focus:border-[var(--color-accent)] focus:bg-[var(--color-paper)] focus:outline-none"
                    />
                  </div>
                </div>

                {error && (
                  <p
                    role="alert"
                    className="rounded-md border border-[var(--color-accent)]/30 bg-[var(--color-blush)] px-3.5 py-2.5 text-xs font-medium text-[var(--color-accent)]"
                  >
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={savingPassword}
                  className="w-full rounded-md bg-[var(--color-accent)] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[var(--color-accent-hover)] disabled:opacity-60 cursor-pointer"
                >
                  {savingPassword ? 'Saving password...' : 'Save Password & Continue'}
                </button>
              </form>

              <button
                type="button"
                onClick={handleSkipPassword}
                className="mt-4 w-full rounded-md border border-[var(--color-line)] px-5 py-2.5 text-sm font-medium text-[var(--color-muted)] hover:bg-[var(--color-surface)] hover:text-[var(--color-ink)] cursor-pointer"
              >
                Skip for now
              </button>
            </div>
          ) : (
            <div className="mt-7 max-w-md">
              <p className="text-sm font-medium text-[var(--color-accent)]">Welcome to Ishq</p>
              <h1 className="font-display mt-2 text-3xl font-medium tracking-tight text-[var(--color-ink)] sm:text-4xl">
                Log in to continue
              </h1>
              <p className="mt-2.5 text-sm leading-relaxed text-[var(--color-muted)]">
                New here? Continue with Google to create a verified account in one click.
              </p>

              <div className="mt-6 space-y-2">
                {googleClientId ? (
                  <div ref={googleButtonRef} className="flex min-h-[44px] w-full justify-start" />
                ) : (
                  <p className="rounded-md border border-[var(--color-line)] bg-[var(--color-surface)] px-3.5 py-2.5 text-xs text-[var(--color-muted)]">
                    Add NEXT_PUBLIC_GOOGLE_CLIENT_ID in .env.local to enable Google sign-in.
                  </p>
                )}
                {googleLoading && (
                  <p className="text-xs text-[var(--color-muted)]">Signing in with Google...</p>
                )}
              </div>

              <div className="my-6 flex items-center gap-3">
                <div className="h-px flex-1 bg-[var(--color-line)]" />
                <span className="text-xs text-[var(--color-muted)]">or log in with password</span>
                <div className="h-px flex-1 bg-[var(--color-line)]" />
              </div>

              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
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
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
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
                  <span className="text-[var(--color-muted)]">No password? Use Google</span>
                </div>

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
                  disabled={submitting || googleLoading}
                  className="w-full rounded-md bg-[var(--color-accent)] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[var(--color-accent-hover)] disabled:opacity-60 cursor-pointer"
                >
                  {submitting ? 'Please wait...' : 'Log in'}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}