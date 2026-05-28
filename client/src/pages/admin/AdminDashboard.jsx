import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, Package, CreditCard, TrendingUp, Shield, Activity } from 'lucide-react';
import { getAnalyticsOverview } from '../../services/analytics.service';
import { getUsers } from '../../services/admin.service';
import StatCard from '../../components/ui/StatCard';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { formatCurrency, formatDate, getRoleBadge } from '../../utils/helpers';

const AdminDashboard = () => {
  const [overview, setOverview] = useState(null);
  const [recentUsers, setRecentUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      getAnalyticsOverview(),
      getUsers({ limit: 5, page: 1 }),
    ])
      .then(([ov, usersRes]) => {
        setOverview(ov.data.data);
        setRecentUsers(usersRes.data.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div>;

  return (
    <div className="space-y-6">
      {/* Header banner */}
      <div className="bg-gradient-to-r from-gray-900 to-gray-700 rounded-xl p-6 text-white">
        <div className="flex items-center gap-3 mb-2">
          <Shield size={24} className="text-blue-400" />
          <h2 className="text-xl font-bold">Admin Control Panel</h2>
        </div>
        <p className="text-gray-300 text-sm">Full platform access — manage users, plans, subscriptions and analytics.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Users" value={overview?.totalUsers?.toLocaleString() || 0} icon={Users} color="blue" />
        <StatCard title="Active Subscriptions" value={overview?.activeSubscriptions?.toLocaleString() || 0} icon={CreditCard} color="green" />
        <StatCard title="Monthly Revenue" value={formatCurrency(overview?.monthlyRevenue || 0)} icon={TrendingUp} color="purple" />
        <StatCard title="Churn Rate" value={`${overview?.churnRate || 0}%`} icon={Activity} color="orange" />
      </div>

      {/* Quick nav cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { to: '/admin/users', icon: Users, label: 'Manage Users', desc: 'Roles, status, delete', color: 'bg-blue-50 text-blue-600' },
          { to: '/admin/plans', icon: Package, label: 'Manage Plans', desc: 'Create, edit, delete plans', color: 'bg-green-50 text-green-600' },
          { to: '/admin/subscriptions', icon: CreditCard, label: 'Subscriptions', desc: 'View all subscriptions', color: 'bg-purple-50 text-purple-600' },
          { to: '/analytics', icon: TrendingUp, label: 'Analytics', desc: 'Revenue & user metrics', color: 'bg-orange-50 text-orange-600' },
        ].map(({ to, icon: Icon, label, desc, color }) => (
          <Link key={to} to={to} className="card hover:shadow-md transition-shadow group">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${color}`}>
              <Icon size={20} />
            </div>
            <p className="font-semibold text-gray-900 text-sm group-hover:text-blue-600 transition-colors">{label}</p>
            <p className="text-xs text-gray-500 mt-0.5">{desc}</p>
          </Link>
        ))}
      </div>

      {/* Recent users */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-gray-900">Recent Users</h3>
          <Link to="/admin/users" className="text-sm text-blue-600 hover:underline">View all</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead>
              <tr className="border-b border-gray-100">
                {['Name', 'Email', 'Role', 'Status', 'Joined'].map(h => (
                  <th key={h} className="text-left text-xs font-medium text-gray-500 pb-3 uppercase">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {recentUsers.map(u => (
                <tr key={u._id} className="hover:bg-gray-50">
                  <td className="py-3 text-sm font-medium text-gray-900">{u.name}</td>
                  <td className="py-3 text-sm text-gray-600">{u.email}</td>
                  <td className="py-3"><span className={getRoleBadge(u.role)}>{u.role}</span></td>
                  <td className="py-3">
                    <span className={u.isActive ? 'badge-green' : 'badge-red'}>
                      {u.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="py-3 text-sm text-gray-500">{formatDate(u.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
