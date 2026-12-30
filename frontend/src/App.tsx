import { lazy, Suspense } from 'react';
import { BrowserRouter, HashRouter, Route, Routes } from 'react-router-dom';
import { SalonProvider } from './store/SalonContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { PromoPosterModal } from './components/PromoPosterModal';
import { HomePage } from './pages/HomePage';

// Route-based code splitting so heavy admin/charts (Recharts) never block initial `/` load
const ServicesPage = lazy(() =>
  import('./pages/ServicesPage').then((m) => ({ default: m.ServicesPage }))
);
const AdminLoginPage = lazy(() =>
  import('./pages/admin/AdminLoginPage').then((m) => ({ default: m.AdminLoginPage }))
);
const AdminDashboardPage = lazy(() =>
  import('./pages/admin/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage }))
);

function RouteFallback() {
  return (
    <div className="min-h-screen bg-ivory flex items-center justify-center">
      <div className="text-xs uppercase tracking-[0.24em] text-gold-dark">Loading…</div>
    </div>
  );
}

function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
      <PromoPosterModal />
    </div>
  );
}

export default function App() {
  // Use HashRouter on GitHub Pages so refreshing /services or /admin never 404s;
  // use clean BrowserRouter URLs on Hostinger / local dev.
  const isGhPages = import.meta.env.BASE_URL !== '/';
  const Router = isGhPages ? HashRouter : BrowserRouter;

  return (
    <SalonProvider>
      <Router>
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            <Route path="/" element={<PublicLayout><HomePage /></PublicLayout>} />
            <Route path="/services" element={<PublicLayout><ServicesPage /></PublicLayout>} />
            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route path="/admin" element={<AdminDashboardPage />} />
          </Routes>
        </Suspense>
      </Router>
    </SalonProvider>
  );
}
