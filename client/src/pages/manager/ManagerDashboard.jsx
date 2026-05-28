import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BarChart3, Users, TrendingUp, Activity } from 'lucide-react';
import { getAnalyticsOverview } from '../../services/analytics.service';
import StatCard from '../../components/ui/StatCard';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { formatCurrency } from '../../utils/helpers';
import { useAuth } from '../../context/AuthContext';

const ManagerDashboard = () => {
  const { user } = useAuth();
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAnalyticsOverview()
      .then(({ data }) => setOverview(data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div>;

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-indigo-600 to-blue-600 rounded-xl p-6 text-white">
        <div className="flex items-center gap-3 mb-2">
          <Activity size={24} className="text-indigo-200" />
          <h2 className="text-xl font-bold">Manager Dashboard</h2>
        </div>
        <p className="text-indigo-200 text-sm">Welcome back, {user?.name}. Here's your platform overview.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Users" value={overview?.totalUsers?.toLocaleString() || 0} icon={Users} color="blue" />
        <StatCard title="Active Users" value={overview?.activeUsers?.toLocaleString() || 0} icon={Activity} color="green" />
        <StatCard title="Monthly Revenue" value={formatCurrency(overview?.monthlyRevenue || 0)} icon={TrendingUp} color="purple" />
        <StatCard title="Active Subs" value={overview?.activeSubscriptions?.toLocaleString() || 0} icon={BarChart3} color="orange" />
      </div>

      {/* KPI summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="card text-center">
          <p className="text-3xl font-extrabold text-gray-900">{overview?.paymentSuccessRate || 0}%</p>
          <p className="text-sm text-gray-500 mt-1">Payment Success Rate</p>
        </div>
        <div className="card text-center">
          <p className="text-3xl font-extrabold text-red-500">{overview?.churnRate || 0}%</p>
          <p className="text-sm text-gray-500 mt-1">Churn Rate</p>
        </div>
        <div className="card text-center">
          <p className="text-3xl font-extrabold text-gray-900">{formatCurrency(overview?.annualRevenue || 0)}</p>
          <p className="text-sm text-gray-500 mt-1">Total Revenue</p>
        </div>
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Link to="/analytics" className="card hover:shadow-md transition-shadow group">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center">
              <BarChart3 size={22} />
            </div>
            <div>
              <p className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">Full Analytics</p>
              <p className="text-sm text-gray-500">Revenue trends, user growth, charts</p>
            </div>
          </div>
        </Link>
        <Link to="/manager/monitoring" className="card hover:shadow-md transition-shadow group">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center">
              <Activity size={22} />
            </div>
            <div>
              <p className="font-semibold text-gray-900 group-hover:text-indigo-600 transition-colors">Monitoring</p>
              <p className="text-sm text-gray-500">Subscription health monitoring</p>
            </div>
          </div>
        </Link>
      </div>
    </div>
  );
};

export default ManagerDashboard;
