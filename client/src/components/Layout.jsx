import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';

import { Footer } from './Footer.jsx';
import { Navbar } from './Navbar.jsx';

/**
 * App shell. Nested routes render into <Outlet />, so the navbar and footer
 * mount once for the whole session instead of remounting on every navigation.
 */
export function Layout() {
  const { pathname } = useLocation();

  /** SPAs preserve scroll position across routes; users expect a fresh page. */
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
