'use client';

import { LogIn, LogOut, Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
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
  const [menuOpen, setMenuOpen] = useState(false);
  const [user, setUser] = useState<HeaderUser | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);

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

  const handleLink = (page: AppPage, sectionId?: string) => {
    setMenuOpen(false);
    onNavigate(page, sectionId);
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
      setUser(null);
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
            <div className="flex items-center gap-2.5">
              <span className="hidden text-sm font-medium text-[var(--color-ink)] sm:inline whitespace-nowrap">
                Hi, {firstName}
              </span>
              <button
                type="button"
                disabled={loggingOut}
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md border border-[var(--color-line)] bg-[var(--color-paper)] px-3.5 py-2 text-sm font-medium text-[var(--color-ink)] transition-colors duration-150 hover:bg-[var(--color-surface)] disabled:opacity-60 cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
                {loggingOut ? '...' : 'Log out'}
              </button>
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
              <p className="border-b border-[var(--color-line)] pb-2 text-xs text-[var(--color-muted)]">
                Signed in as {user.name}
              </p>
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
  );
}