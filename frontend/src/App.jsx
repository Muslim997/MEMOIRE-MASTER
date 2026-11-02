import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import { HelmetProvider } from 'react-helmet-async';

import { AuthProvider, useAuth } from './contexts/AuthContext';
import './styles/globals.css';

/* ── Auth Pages ── */
import LoginPage      from './components/auth/LoginPage';
import AdminLoginPage from './components/auth/AdminLoginPage';
import RegisterPage   from './components/auth/RegisterPage';

/* ── Producteur Pages ── */
import DashboardPage from './components/dashboard/DashboardPage';
import ClimatPage    from './components/climat/ClimatPage';
import {
  RecommandationsPage,
  AlertesPage,
  MarchePage,
  ParcellesPage,
  PrevisionPage,
  ProfilPage,
} from './components/pages/ProducteurPages';
import {
  ParcelleFormPage,
  ParcelleDetailsPage,
  AppelConseillierPage,
  SaveRecommendationPage,
} from './components/pages/ProducteurFormPages';

/* ── Admin Pages ── */
import {
  AdminDashboardPage,
  AdminUsersPage,
  AdminReglesPage,
  AdminRapportsPage,
  AdminIAPage,
  AdminSantePage,
} from './components/pages/AdminPages';
import {
  AdminAddUserPage,
  AdminAddReglePage,
  AdminGenerateReportPage,
} from './components/pages/AdminFormPages';

/* ── Loading spinner ── */
const Loading = () => (
  <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'100vh', flexDirection:'column', gap:16 }}>
    <div style={{ fontFamily:'var(--ff-head)', fontSize:'1.5rem', color:'var(--forest)' }}>🌿 AGRI-INTEL IA</div>
    <div style={{ width:40, height:40, borderRadius:'50%', border:'3px solid var(--border)', borderTopColor:'var(--forest)', animation:'spin .7s linear infinite' }} />
    <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
  </div>
);

/* ════════════════════════════════════════════════
   GUARDS D'ACCÈS
   ════════════════════════════════════════════════ */

/* Redirige vers /login si non authentifié */
const PrivateRoute = ({ children }) => {
  const { isAuth, loading } = useAuth();
  if (loading) return <Loading />;
  return isAuth ? children : <Navigate to="/login" replace />;
};

/* Redirige vers /admin/login si non admin */
const AdminRoute = ({ children }) => {
  const { isAuth, isAdmin, loading } = useAuth();
  if (loading) return <Loading />;
  if (!isAuth) return <Navigate to="/admin/login" replace />;
  if (!isAdmin) return <Navigate to="/admin/login" replace />;
  return children;
};

/* Redirige si déjà connecté */
const PublicRoute = ({ children }) => {
  const { isAuth, isAdmin, loading } = useAuth();
  if (loading) return <Loading />;
  if (isAuth && isAdmin) return <Navigate to="/admin" replace />;
  if (isAuth && !isAdmin) return <Navigate to="/dashboard" replace />;
  return children;
};

/* ════════════════════════════════════════════════
   REACT QUERY CONFIG
   ════════════════════════════════════════════════ */
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 5 * 60 * 1000,       // 5 min
      refetchOnWindowFocus: false,
      onError: (err) => console.error('[Query Error]', err),
    },
    mutations: {
      onError: (err) => console.error('[Mutation Error]', err),
    },
  },
});

/* ════════════════════════════════════════════════
   ROUTER PRINCIPAL
   ════════════════════════════════════════════════ */
const AppRoutes = () => (
  <Routes>
    {/* ── Auth publiques ── */}
    <Route path="/login"       element={<PublicRoute><LoginPage /></PublicRoute>} />
    <Route path="/admin/login" element={<PublicRoute><AdminLoginPage /></PublicRoute>} />
    <Route path="/register"    element={<PublicRoute><RegisterPage /></PublicRoute>} />

    {/* ── Espace Producteur ── */}
    <Route path="/dashboard"       element={<PrivateRoute><DashboardPage /></PrivateRoute>} />
    <Route path="/climat"          element={<PrivateRoute><ClimatPage /></PrivateRoute>} />
    <Route path="/recommandations" element={<PrivateRoute><RecommandationsPage /></PrivateRoute>} />
    <Route path="/recommandations/:recoId/save" element={<PrivateRoute><SaveRecommendationPage /></PrivateRoute>} />
    <Route path="/alertes"         element={<PrivateRoute><AlertesPage /></PrivateRoute>} />
    <Route path="/alertes/conseiller" element={<PrivateRoute><AppelConseillierPage /></PrivateRoute>} />
    <Route path="/parcelles"       element={<PrivateRoute><ParcellesPage /></PrivateRoute>} />
    <Route path="/parcelles/add"   element={<PrivateRoute><ParcelleFormPage /></PrivateRoute>} />
    <Route path="/parcelles/:parcelleId" element={<PrivateRoute><ParcelleDetailsPage /></PrivateRoute>} />
    <Route path="/parcelles/:parcelleId/edit" element={<PrivateRoute><ParcelleFormPage /></PrivateRoute>} />
    <Route path="/prevision"       element={<PrivateRoute><PrevisionPage /></PrivateRoute>} />
    <Route path="/marche"          element={<PrivateRoute><MarchePage /></PrivateRoute>} />
    <Route path="/profil"          element={<PrivateRoute><ProfilPage /></PrivateRoute>} />

    {/* ── Espace Admin ── */}
    <Route path="/admin"            element={<AdminRoute><AdminDashboardPage /></AdminRoute>} />
    <Route path="/admin/users"      element={<AdminRoute><AdminUsersPage /></AdminRoute>} />
    <Route path="/admin/users/add"  element={<AdminRoute><AdminAddUserPage /></AdminRoute>} />
    <Route path="/admin/users/:userId/edit" element={<AdminRoute><AdminAddUserPage /></AdminRoute>} />
    <Route path="/admin/regles"     element={<AdminRoute><AdminReglesPage /></AdminRoute>} />
    <Route path="/admin/regles/add" element={<AdminRoute><AdminAddReglePage /></AdminRoute>} />
    <Route path="/admin/regles/:regleId/edit" element={<AdminRoute><AdminAddReglePage /></AdminRoute>} />
    <Route path="/admin/rapports"   element={<AdminRoute><AdminRapportsPage /></AdminRoute>} />
    <Route path="/admin/rapports/generate" element={<AdminRoute><AdminGenerateReportPage /></AdminRoute>} />
    <Route path="/admin/ia"         element={<AdminRoute><AdminIAPage /></AdminRoute>} />
    <Route path="/admin/sante"      element={<AdminRoute><AdminSantePage /></AdminRoute>} />

    {/* ── Routes publiques démo (sans auth) ── */}
    <Route path="/demo/dashboard"       element={<DashboardPage />} />
    <Route path="/demo/climat"          element={<ClimatPage />} />
    <Route path="/demo/recommandations" element={<RecommandationsPage />} />
    <Route path="/demo/recommandations/:recoId/save" element={<SaveRecommendationPage />} />
    <Route path="/demo/alertes"         element={<AlertesPage />} />
    <Route path="/demo/alertes/conseiller" element={<AppelConseillierPage />} />
    <Route path="/demo/parcelles"       element={<ParcellesPage />} />
    <Route path="/demo/parcelles/add"   element={<ParcelleFormPage />} />
    <Route path="/demo/parcelles/:parcelleId" element={<ParcelleDetailsPage />} />
    <Route path="/demo/parcelles/:parcelleId/edit" element={<ParcelleFormPage />} />
    <Route path="/demo/prevision"       element={<PrevisionPage />} />
    <Route path="/demo/marche"          element={<MarchePage />} />
    <Route path="/demo/profil"          element={<ProfilPage />} />
    <Route path="/demo/admin"           element={<AdminDashboardPage />} />
    <Route path="/demo/admin/users"     element={<AdminUsersPage />} />
    <Route path="/demo/admin/users/add"  element={<AdminAddUserPage />} />
    <Route path="/demo/admin/users/:userId/edit" element={<AdminAddUserPage />} />
    <Route path="/demo/admin/regles"    element={<AdminReglesPage />} />
    <Route path="/demo/admin/regles/add" element={<AdminAddReglePage />} />
    <Route path="/demo/admin/regles/:regleId/edit" element={<AdminAddReglePage />} />
    <Route path="/demo/admin/rapports"  element={<AdminRapportsPage />} />
    <Route path="/demo/admin/rapports/generate" element={<AdminGenerateReportPage />} />
    <Route path="/demo/admin/ia"        element={<AdminIAPage />} />
    <Route path="/demo/admin/sante"     element={<AdminSantePage />} />

    {/* ── Redirections ── */}
    <Route path="/"   element={<Navigate to="/login" replace />} />
    <Route path="*"   element={<Navigate to="/login" replace />} />
  </Routes>
);

/* ════════════════════════════════════════════════
   APP ROOT
   ════════════════════════════════════════════════ */
export default function App() {
  return (
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <AuthProvider>
            <AppRoutes />
            <Toaster
              position="top-right"
              gutter={8}
              toastOptions={{
                duration: 4000,
                style: {
                  fontFamily: 'var(--ff-body)',
                  fontSize: '0.875rem',
                  borderRadius: '10px',
                  padding: '12px 16px',
                },
                success: { iconTheme: { primary: 'var(--success)', secondary: '#fff' } },
                error:   { iconTheme: { primary: 'var(--danger)',  secondary: '#fff' } },
              }}
            />
          </AuthProvider>
        </BrowserRouter>
      </QueryClientProvider>
    </HelmetProvider>
  );
}
