'use client';

import { ChevronDown, FolderHeart, KeyRound, LogIn, LogOut, Menu, Plus, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { AnnouncementBanner } from './AnnouncementBanner';
import { useEffect, useRef, useState } from 'react';
import { AppPage } from '../types/store';

interface HeaderUser {
  id: string;
  name: string;
  email: string;
}

interface HeaderProps {
  currentPage: AppPage;
  savedWishCount?: number;
  onNavigate: (page: AppPage, sectionId?: string) => void;
}

export function Header({ currentPage, onNavigate }: HeaderProps) {
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [user, setUser] = useState<HeaderUser | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/auth/me', { credentials: 'include' })
      .then((res) => (res.ok ? res.json() : { user: null }))
      .then((data) => {
        if (active) setUser(data?.user ?? null);
      })
      .catch(() => {
        if (active) setUser(null);
      });
    return () => {
      active = false;
    };
  }, [currentPage]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setProfileOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const handleLink = (page: AppPage, sectionId?: string) => {
    setMenuOpen(false);
    setProfileOpen(false);
    onNavigate(page, sectionId);
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
      setUser(null);
      setProfileOpen(false);
      setMenuOpen(false);
      onNavigate('home');
    } finally {
      setLoggingOut(false);
    }
  };

  const navItems: { label: string; page: AppPage; sectionId?: string; isActive: boolean }[] = [
    { label: 'Home', page: 'home', isActive: currentPage === 'home' },
    { label: 'Templates', page: 'templates', isActive: currentPage === 'templates' },
    { label: 'How It Works', page: 'home', sectionId: 'how-it-works', isActive: false },
    { label: 'Pricing', page: 'home', sectionId: 'pricing', isActive: false },
    { label: 'FAQ', page: 'home', sectionId: 'faq', isActive: false },
  ];

  const firstName = user?.name?.trim().split(' ')[0] || 'Account';

  return (
    <>
      <AnnouncementBanner />
      <header className="sticky top-0 z-40 border-b border-[var(--color-line)] bg-[var(--color-canvas)]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-6">
        <button
          type="button"
          onClick={() => handleLink('home')}
          className="font-display whitespace-nowrap shrink-0 text-2xl font-semibold tracking-tight text-[var(--color-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)] focus-visible:ring-offset-2 rounded cursor-pointer"
        >
          Ishq
        </button>

        <nav aria-label="Primary" className="hidden md:flex items-center gap-7 text-sm font-medium">
          {navItems.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => handleLink(item.page, item.sectionId)}
              className={`whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer ${
                item.isActive
                  ? 'text-[var(--color-accent)] underline underline-offset-8 decoration-2'
                  : 'text-[var(--color-muted)] hover:text-[var(--color-ink)] hover:underline underline-offset-8 decoration-[var(--color-accent)]/50'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          {user ? (
            <div ref={dropdownRef} className="relative">
              <button
                type="button"
                aria-haspopup="menu"
                aria-expanded={profileOpen}
                onClick={() => setProfileOpen((prev) => !prev)}
                className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md border border-[var(--color-line)] bg-[var(--color-paper)] px-3.5 py-2 text-sm font-medium text-[var(--color-ink)] transition-colors hover:bg-[var(--color-surface)] cursor-pointer"
              >
                <span>{firstName}</span>
                <ChevronDown
                  className={`h-4 w-4 text-[var(--color-muted)] transition-transform ${
                    profileOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {profileOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-56 overflow-hidden rounded-lg border border-[var(--color-line)] bg-[var(--color-paper)] shadow-lg z-50"
                >
                  <div className="border-b border-[var(--color-line)] px-4 py-3">
                    <p className="truncate text-sm font-semibold text-[var(--color-ink)]">
                      {user.name}
                    </p>
                    <p className="truncate text-xs text-[var(--color-muted)]">{user.email}</p>
                  </div>

                  <div className="py-1.5">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setProfileOpen(false);
                        router.push('/dashboard');
                      }}
                      className="flex w-full items-center gap-2.5 px-4 py-2 text-left text-sm text-[var(--color-ink)] hover:bg-[var(--color-surface)] cursor-pointer"
                    >
                      <FolderHeart className="h-4 w-4 text-[var(--color-accent)]" />
                      My Wishes
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setProfileOpen(false);
                        router.push('/settings');
                      }}
                      className="flex w-full items-center gap-2.5 px-4 py-2 text-left text-sm text-[var(--color-ink)] hover:bg-[var(--color-surface)] cursor-pointer"
                    >
                      <KeyRound className="h-4 w-4 text-[var(--color-muted)]" />
                      Password &amp; Security
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => handleLink('templates')}
                      className="flex w-full items-center gap-2.5 px-4 py-2 text-left text-sm text-[var(--color-ink)] hover:bg-[var(--color-surface)] cursor-pointer"
                    >
                      <Plus className="h-4 w-4 text-[var(--color-muted)]" />
                      Create New Wish
                    </button>
                  </div>

                  <div className="border-t border-[var(--color-line)] py-1.5">
                    <button
                      type="button"
                      role="menuitem"
                      disabled={loggingOut}
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2.5 px-4 py-2 text-left text-sm text-[var(--color-accent)] hover:bg-[var(--color-blush)]/60 disabled:opacity-60 cursor-pointer"
                    >
                      <LogOut className="h-4 w-4" />
                      {loggingOut ? 'Logging out...' : 'Log out'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => handleLink('login')}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md px-4 py-2 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)] focus-visible:ring-offset-2 cursor-pointer ${
                currentPage === 'login'
                  ? 'bg-[var(--color-ink)] text-white'
                  : 'bg-[var(--color-accent)] text-white hover:bg-[var(--color-accent-hover)]'
              }`}
            >
              <LogIn className="h-4 w-4" />
              Log in
            </button>
          )}

          <button
            type="button"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-md text-[var(--color-ink)] hover:bg-[var(--color-surface)] md:hidden cursor-pointer"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-[var(--color-line)] bg-[var(--color-canvas)] px-6 py-4 md:hidden"
        >
          <div className="flex flex-col gap-3">
            {user && (
              <div className="border-b border-[var(--color-line)] pb-3">
                <p className="text-xs font-medium text-[var(--color-ink)]">{user.name}</p>
                <p className="text-[11px] text-[var(--color-muted)]">{user.email}</p>
                <div className="mt-2.5 flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      router.push('/dashboard');
                    }}
                    className="flex-1 rounded-md border border-[var(--color-line)] bg-[var(--color-paper)] px-3 py-1.5 text-xs font-medium text-[var(--color-ink)] cursor-pointer"
                  >
                    My Wishes
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      router.push('/settings');
                    }}
                    className="flex-1 rounded-md border border-[var(--color-line)] bg-[var(--color-paper)] px-3 py-1.5 text-xs font-medium text-[var(--color-ink)] cursor-pointer"
                  >
                    Password
                  </button>
                  <button
                    type="button"
                    disabled={loggingOut}
                    onClick={handleLogout}
                    className="rounded-md bg-[var(--color-blush)] px-3 py-1.5 text-xs font-medium text-[var(--color-accent)] cursor-pointer"
                  >
                    Log out
                  </button>
                </div>
              </div>
            )}
            {navItems.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => handleLink(item.page, item.sectionId)}
                className={`py-1.5 text-left text-sm font-medium cursor-pointer ${
                  item.isActive ? 'text-[var(--color-accent)]' : 'text-[var(--color-ink)]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </nav>
      )}
    </header>
    </>
  );
}