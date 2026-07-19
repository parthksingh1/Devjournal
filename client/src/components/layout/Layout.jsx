/**
 * components/layout/Layout.jsx — the shared shell for protected pages.
 *
 * React Router's <Outlet /> renders the matched child route inside this
 * shell — so Navbar shows on every protected page without repeating it.
 */

import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';

export default function Layout() {
  return (
    <div className="flex h-full flex-col">
      <Navbar />
      <main className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-6xl px-4 py-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
