import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CreditCard, TrendingUp, Package, Clock } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import StatCard from '../../components/ui/StatCard';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { getMySubscription, getInvoices } from '../../services/billing.service';
import { formatCurrency, formatDate, getStatusColor } from '../../utils/helpers';

const Dashboard = () => {
  const { user, isAdmin, isManager } = useAuth();
  const [subscription, setSubscription] = useState(null);
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getMySubscription(), getInvoices()])
      .then(([subRes, invRes]) => {
        setSubscription(subRes.data.subscription);
        setInvoices(invRes.data.invoices?.slice(0, 5) || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div>;

  const totalSpend = invoices.reduce((s, i) => s + (i.amount || 0), 0);

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl p-6 text-white">
        <h2 className="text-2xl font-bold">Welcome back, {user?.name?.split(' ')[0]}! 👋</h2>
        <p className="text-blue-100 mt-1 text-sm">
          {isAdmin ? 'You have admin access to all features.' : isManager ? 'You have access to analytics and monitoring.' : 'Manage your subscription and billing below.'}
        </p>
        {(isAdmin || isManager) && (
          <Link to="/analytics" className="inline-block mt-3 bg-white text-blue-600 text-sm font-semibold px-4 py-2 rounded-lg hover:bg-blue-50 transition-colors">
            View Analytics →
          </Link>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Current Plan"
          value={subscription?.planId?.name || 'Free'}
          icon={Package}
          color="blue"
        />
        <StatCard
          title="Status"
          value={subscription ? subscription.status : 'No subscription'}
          icon={TrendingUp}
          color={subscription?.status === 'active' ? 'green' : 'orange'}
        />
        <StatCard
          title="Total Spend"
          value={formatCurrency(totalSpend)}
          icon={CreditCard}
          color="purple"
        />
        <StatCard
          title="Next Renewal"
          value={subscription?.currentPeriodEnd ? formatDate(subscription.currentPeriodEnd) : '—'}
          icon={Clock}
          color="orange"
        />
      </div>

      {/* Subscription card */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900">Current Subscription</h3>
            <Link to="/subscription" className="text-sm text-blue-600 hover:underline">Manage</Link>
          </div>
          {subscription ? (
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Plan</span>
                <span className="font-medium">{subscription.planId?.name}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Price</span>
                <span className="font-medium">{formatCurrency(subscription.planId?.price)}/mo</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Status</span>
                <span className={getStatusColor(subscription.status)}>{subscription.status}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Renews</span>
                <span className="font-medium">{formatDate(subscription.currentPeriodEnd)}</span>
              </div>
              {subscription.cancelAtPeriodEnd && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 text-xs text-yellow-700">
                  ⚠ Subscription will cancel at period end
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-6">
              <p className="text-gray-500 text-sm mb-3">No active subscription</p>
              <Link to="/billing" className="btn-primary text-sm py-1.5 px-4">View Plans</Link>
            </div>
          )}
        </div>

        {/* Recent invoices */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900">Recent Invoices</h3>
            <Link to="/billing" className="text-sm text-blue-600 hover:underline">View all</Link>
          </div>
          {invoices.length > 0 ? (
            <div className="space-y-3">
              {invoices.map((inv) => (
                <div key={inv.id} className="flex items-center justify-between text-sm">
                  <div>
                    <p className="font-medium text-gray-900">{formatCurrency(inv.amount)}</p>
                    <p className="text-gray-400 text-xs">{formatDate(inv.date)}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={getStatusColor(inv.status)}>{inv.status}</span>
                    {inv.url && (
                      <a href={inv.url} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline text-xs">
                        View
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-sm text-center py-6">No invoices yet</p>
          )}
        </div>
      </div>

      {/* Quick actions */}
      <div className="card">
        <h3 className="font-semibold text-gray-900 mb-4">Quick Actions</h3>
        <div className="flex flex-wrap gap-3">
          <Link to="/billing" className="btn-secondary text-sm">Upgrade Plan</Link>
          <Link to="/subscription" className="btn-secondary text-sm">Manage Subscription</Link>
          <Link to="/profile" className="btn-secondary text-sm">Edit Profile</Link>
          {(isAdmin || isManager) && (
            <Link to="/analytics" className="btn-primary text-sm">View Analytics</Link>
          )}
          {isAdmin && (
            <Link to="/admin/users" className="btn-secondary text-sm">Manage Users</Link>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
