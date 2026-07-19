/**
 * routes/AppRoutes.jsx — the app's routing table.
 *
 * PUBLIC routes render without auth (Login, Register, Public Profile).
 * PROTECTED routes are wrapped in <ProtectedRoute> AND share the <Layout>
 * that renders the top nav.
 *
 * When she adds a new page: create the component in `pages/`, then add it
 * here. That's the whole recipe.
 */

import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import Layout from '../components/layout/Layout';

import LoginPage from '../pages/LoginPage';
import RegisterPage from '../pages/RegisterPage';
import DashboardPage from '../pages/DashboardPage';
import ProblemsPage from '../pages/ProblemsPage';
import ProblemDetailPage from '../pages/ProblemDetailPage';
import ProblemFormPage from '../pages/ProblemFormPage';
import PublicProfilePage from '../pages/PublicProfilePage';
import SettingsPage from '../pages/SettingsPage';
import NotFoundPage from '../pages/NotFoundPage';

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/u/:username" element={<PublicProfilePage />} />

      {/* Protected — all inside the shared Layout */}
      <Route
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/problems" element={<ProblemsPage />} />
        <Route path="/problems/new" element={<ProblemFormPage mode="create" />} />
        <Route path="/problems/:id" element={<ProblemDetailPage />} />
        <Route path="/problems/:id/edit" element={<ProblemFormPage mode="edit" />} />
        <Route path="/settings" element={<SettingsPage />} />
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
