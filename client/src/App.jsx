/**
 * App.jsx — the top-level component. Delegates to the router.
 *
 * We keep App tiny so you always know where to look for routing decisions:
 * `src/routes/AppRoutes.jsx`. Adding a page = editing one file.
 */

import AppRoutes from './routes/AppRoutes';

export default function App() {
  return <AppRoutes />;
}
