import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import ErrorBoundary from './components/ErrorBoundary';
import MaintenanceGate from './components/MaintenanceGate';
import Layout from './components/Layout';
import HomePage from './pages/Home';
import CategoryPage from './pages/Category';
import ArticlePage from './pages/Article';
import AboutPage from './pages/About';
import PrivacyPolicyPage from './pages/PrivacyPolicy';
import NotFoundPage from './pages/NotFound';
import GoogleCallback from './pages/GoogleCallback';
import { LanguageContext, getLangFromPath, type Language } from './i18n';
import { AdminAuthProvider, useAdminAuth } from './admin/AdminAuth';
import AdminLogin from './admin/AdminLogin';
import AdminResetPassword from './admin/AdminResetPassword';
import AdminLayout from './admin/AdminLayout';
import AdminDashboard from './admin/AdminDashboard';
import AdminArticles from './admin/AdminArticles';
import AdminArticleEditor from './admin/AdminArticleEditor';
import AdminUsers from './admin/AdminUsers';
import AdminMedia from './admin/AdminMedia';
import AdminAds from './admin/AdminAds';
import AdminCategories from './admin/AdminCategories';
import AdminProfile from './admin/AdminProfile';

function AdminApp() {
  const { user, loading } = useAdminAuth();
  if (loading) return <div className="min-h-screen flex items-center justify-center text-gray-400">Loading…</div>;
  if (!user) return <AdminLogin />;
  const isAuthor = user.role === 'AUTHOR';
  return (
    <AdminLayout>
      <Routes>
        {/* Authors go straight to their articles, not the dashboard */}
        <Route index element={isAuthor ? <AdminArticles /> : <AdminDashboard />} />
        <Route path="articles" element={<AdminArticles />} />
        <Route path="articles/new" element={<AdminArticleEditor />} />
        <Route path="articles/:id/edit" element={<AdminArticleEditor />} />
        {/* Admin/Editor only routes */}
        {!isAuthor && <Route path="users" element={<AdminUsers />} />}
        {!isAuthor && <Route path="categories" element={<AdminCategories />} />}
        {!isAuthor && <Route path="ads" element={<AdminAds />} />}
        <Route path="media" element={<AdminMedia />} />
        <Route path="profile" element={<AdminProfile />} />
        <Route path="*" element={<Navigate to={isAuthor ? "/admin/articles" : "/admin"} replace />} />
      </Routes>
    </AdminLayout>
  );
}

function LangAwareLayout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const lang: Language = getLangFromPath(location.pathname);
  return (
    <LanguageContext.Provider value={lang}>
      {children}
    </LanguageContext.Provider>
  );
}

function LangRoutes() {
  return (
    <LangAwareLayout>
      <Routes>
        <Route path='/' element={<MaintenanceGate><Layout><HomePage /></Layout></MaintenanceGate>} />
        <Route path='category/:slug' element={<MaintenanceGate><Layout><CategoryPage /></Layout></MaintenanceGate>} />
        <Route path='article/:slug' element={<MaintenanceGate><Layout><ArticlePage /></Layout></MaintenanceGate>} />
        <Route path='about' element={<MaintenanceGate><Layout><AboutPage /></Layout></MaintenanceGate>} />
        <Route path='privacy' element={<MaintenanceGate><Layout><PrivacyPolicyPage /></Layout></MaintenanceGate>} />
        <Route path='*' element={<MaintenanceGate><Layout><NotFoundPage /></Layout></MaintenanceGate>} />
      </Routes>
    </LangAwareLayout>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
    <BrowserRouter>
      <Routes>
        {/* English (no prefix) */}
        <Route path='/*' element={<LangRoutes />} />
        {/* French */}
        <Route path='/fr/*' element={<LangRoutes />} />
        {/* Kinyarwanda */}
        <Route path='/rw/*' element={<LangRoutes />} />
        {/* Google OAuth callback */}
        <Route path='/auth/google/callback' element={<GoogleCallback />} />
        {/* Login / Super login (English, French, Kinyarwanda) */}
        <Route path='/login' element={<AdminAuthProvider><AdminLogin /></AdminAuthProvider>} />
        <Route path='/en/login' element={<AdminAuthProvider><AdminLogin /></AdminAuthProvider>} />
        <Route path='/fr/login' element={<AdminAuthProvider><AdminLogin /></AdminAuthProvider>} />
        <Route path='/rw/login' element={<AdminAuthProvider><AdminLogin /></AdminAuthProvider>} />
        {/* Password reset — public page linked from reset emails (must stay
            outside the authed /admin/* branch; static routes outrank the splat) */}
        <Route path='/admin/reset-password' element={<AdminResetPassword />} />
        <Route path='/fr/admin/reset-password' element={<AdminResetPassword />} />
        <Route path='/rw/admin/reset-password' element={<AdminResetPassword />} />
        {/* Admin (English, French, Kinyarwanda) */}
        <Route path='/admin/*' element={<AdminAuthProvider><AdminApp /></AdminAuthProvider>} />
        <Route path='/fr/admin/*' element={<AdminAuthProvider><AdminApp /></AdminAuthProvider>} />
        <Route path='/rw/admin/*' element={<AdminAuthProvider><AdminApp /></AdminAuthProvider>} />
      </Routes>
    </BrowserRouter>
    </ErrorBoundary>
  );
}
