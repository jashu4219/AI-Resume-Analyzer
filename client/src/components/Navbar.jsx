import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';

import { useAuth } from '../hooks/useAuth.js';
import { ThemeToggle } from './ThemeToggle.jsx';
import { CloseIcon, MenuIcon, SparklesIcon } from './icons.jsx';

const PUBLIC_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/analyzer', label: 'Analyzer' },
];

/** Only meaningful once signed in — the route is guarded. */
const PRIVATE_LINKS = [{ to: '/dashboard', label: 'Dashboard' }];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuth();

  const links = isAuthenticated ? [...PUBLIC_LINKS, ...PRIVATE_LINKS] : PUBLIC_LINKS;

  function onLogout() {
    logout();
    navigate('/', { replace: true });
  }

  /** Solid background only once scrolled, so the hero reads edge-to-edge. */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  /** A route change must always dismiss the mobile menu. */
  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 ${
        scrolled ? 'border-b border-line bg-page/80 backdrop-blur-xl' : 'bg-transparent'
      }`}
    >
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5 font-semibold text-ink">
          <span className="rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 p-2 shadow-lg shadow-brand-600/25">
            <SparklesIcon className="h-4 w-4 text-white" />
          </span>
          <span className="text-lg tracking-tight">
            Resume<span className="text-brand-400">AI</span>
          </span>
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) =>
                `rounded-lg px-4 py-2 text-sm font-medium transition ${
                  isActive ? 'bg-line text-ink' : 'text-muted hover:text-ink'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </div>

        <div className="hidden items-center gap-3 md:flex">
          <ThemeToggle />

          {isAuthenticated ? (
            <>
              <span className="flex items-center gap-2 text-sm text-muted">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-brand-600/20 text-xs font-semibold text-brand-300">
                  {getInitials(user?.name)}
                </span>
                <span className="max-w-[10rem] truncate font-medium">{user?.name}</span>
              </span>
              <button
                type="button"
                onClick={onLogout}
                className="rounded-lg px-3 py-2 text-sm font-medium text-muted transition hover:text-ink"
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-lg px-4 py-2 text-sm font-medium text-muted transition hover:text-ink"
              >
                Sign in
              </Link>
              <Link
                to="/signup"
                className="rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-brand-600/25 transition hover:bg-brand-500"
              >
                Get started
              </Link>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            className="rounded-lg p-2 text-muted transition hover:bg-line"
          >
            {menuOpen ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </nav>

      {menuOpen && (
        <div className="animate-fade-in border-t border-line bg-page/95 backdrop-blur-xl md:hidden">
          <div className="space-y-1 px-4 py-4">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) =>
                  `block rounded-lg px-4 py-2.5 text-sm font-medium transition ${
                    isActive ? 'bg-line text-ink' : 'text-muted hover:bg-[var(--field-bg)]'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}

            {isAuthenticated ? (
              <>
                <p className="px-4 pt-3 pb-1 text-xs tracking-wider text-faint uppercase">
                  Signed in as {user?.name}
                </p>
                <button
                  type="button"
                  onClick={onLogout}
                  className="block w-full rounded-lg px-4 py-2.5 text-left text-sm font-medium text-muted transition hover:bg-[var(--field-bg)]"
                >
                  Sign out
                </button>
              </>
            ) : (
              <>
                <NavLink
                  to="/login"
                  className="block rounded-lg px-4 py-2.5 text-sm font-medium text-muted transition hover:bg-[var(--field-bg)]"
                >
                  Sign in
                </NavLink>
                <Link
                  to="/signup"
                  className="mt-2 block rounded-xl bg-brand-600 px-4 py-2.5 text-center text-sm font-semibold text-white"
                >
                  Get started
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

/** "Jaswanth Reddy" -> "JR". Falls back to a neutral glyph for odd names. */
function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);

  if (parts.length === 0) return '·';

  return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
}
