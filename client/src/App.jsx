import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute, RoleRoute, GuestRoute } from './routes/ProtectedRoute';

// Layouts
import DashboardLayout from './layouts/DashboardLayout';
import PublicLayout from './layouts/PublicLayout';

// Auth pages (no layout)
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';

// Public pages
import Home from './pages/public/Home';
import Pricing from './pages/public/Pricing';
import { About, Contact } from './pages/public/StaticPages';

// Dashboard pages (all roles)
import Dashboard from './pages/dashboard/Dashboard';
import Profile from './pages/dashboard/Profile';
import Settings from './pages/dashboard/Settings';

// Billing pages
import Billing from './pages/billing/Billing';
import Subscription from './pages/billing/Subscription';

// Analytics
import Analytics from './pages/analytics/Analytics';

// Admin pages
import AdminDashboard from './pages/admin/AdminDashboard';
import UsersManagement from './pages/admin/UsersManagement';
import PlansManagement from './pages/admin/PlansManagement';
import SubscriptionsManagement from './pages/admin/SubscriptionsManagement';

// Manager pages
import ManagerDashboard from './pages/manager/ManagerDashboard';
import Monitoring from './pages/manager/Monitoring';

const App = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3500,
            style: { fontSize: '14px', borderRadius: '10px', padding: '12px 16px' },
          }}
        />
        <Routes>
          {/* ─── Public routes ─── */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/pricing" element={<Pricing />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
          </Route>

          {/* ─── Guest-only (redirect if logged in) ─── */}
          <Route element={<GuestRoute />}>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
          </Route>

          {/* ─── Protected: all authenticated users ─── */}
          <Route element={<ProtectedRoute />}>
            <Route element={<DashboardLayout />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/billing" element={<Billing />} />
              <Route path="/subscription" element={<Subscription />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/settings" element={<Settings />} />
            </Route>
          </Route>

          {/* ─── Analytics: admin + manager ─── */}
          <Route element={<RoleRoute roles={['admin', 'manager']} />}>
            <Route element={<DashboardLayout />}>
              <Route path="/analytics" element={<Analytics />} />
            </Route>
          </Route>

          {/* ─── Manager routes ─── */}
          <Route element={<RoleRoute roles={['manager', 'admin']} />}>
            <Route element={<DashboardLayout />}>
              <Route path="/manager" element={<ManagerDashboard />} />
              <Route path="/manager/monitoring" element={<Monitoring />} />
            </Route>
          </Route>

          {/* ─── Admin-only routes ─── */}
          <Route element={<RoleRoute roles={['admin']} />}>
            <Route element={<DashboardLayout />}>
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/admin/users" element={<UsersManagement />} />
              <Route path="/admin/plans" element={<PlansManagement />} />
              <Route path="/admin/subscriptions" element={<SubscriptionsManagement />} />
            </Route>
          </Route>

          {/* ─── Fallback ─── */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
