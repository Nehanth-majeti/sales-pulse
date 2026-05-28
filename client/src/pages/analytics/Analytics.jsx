import React, { useEffect, useState } from 'react';
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend,
} from 'recharts';
import { Users, DollarSign, TrendingUp, CreditCard } from 'lucide-react';
import {
  getAnalyticsOverview,
  getRevenueTrend,
  getUserGrowth,
  getSubscriptionStats,
} from '../../services/analytics.service';
import StatCard from '../../components/ui/StatCard';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { formatCurrency, formatMonthYear } from '../../utils/helpers';

const COLORS = ['#3b82f6', '#10b981', '#8b5cf6', '#f59e0b', '#ef4444'];

const Analytics = () => {
  const [overview, setOverview] = useState(null);
  const [revenue, setRevenue] = useState([]);
  const [userGrowth, setUserGrowth] = useState([]);
  const [subStats, setSubStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      getAnalyticsOverview(),
      getRevenueTrend(),
      getUserGrowth(),
      getSubscriptionStats(),
    ])
      .then(([ov, rv, ug, ss]) => {
        setOverview(ov.data.data);
        setRevenue(rv.data.data.map((d) => ({ ...d, month: formatMonthYear(d.month) })));
        setUserGrowth(ug.data.data.map((d) => ({ ...d, month: formatMonthYear(d.month) })));
        setSubStats(ss.data.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div>;

  return (
    <div className="space-y-6">
      {/* Overview stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Users"
          value={overview?.totalUsers?.toLocaleString() || 0}
          icon={Users}
          color="blue"
        />
        <StatCard
          title="Monthly Revenue"
          value={formatCurrency(overview?.monthlyRevenue || 0)}
          icon={DollarSign}
          color="green"
        />
        <StatCard
          title="Active Subscriptions"
          value={overview?.activeSubscriptions?.toLocaleString() || 0}
          icon={CreditCard}
          color="purple"
        />
        <StatCard
          title="Churn Rate"
          value={`${overview?.churnRate || 0}%`}
          icon={TrendingUp}
          color="orange"
        />
      </div>

      {/* Secondary stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="card text-center">
          <p className="text-sm text-gray-500">Active Users</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{overview?.activeUsers?.toLocaleString()}</p>
        </div>
        <div className="card text-center">
          <p className="text-sm text-gray-500">Annual Revenue</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{formatCurrency(overview?.annualRevenue || 0)}</p>
        </div>
        <div className="card text-center">
          <p className="text-sm text-gray-500">Payment Success Rate</p>
          <p className="text-2xl font-bold text-green-600 mt-1">{overview?.paymentSuccessRate || 0}%</p>
        </div>
      </div>

      {/* Revenue trend area chart */}
      <div className="card">
        <h3 className="font-semibold text-gray-900 mb-6">Revenue Trend (12 months)</h3>
        <ResponsiveContainer width="100%" height={280}>
          <AreaChart data={revenue}>
            <defs>
              <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis dataKey="month" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `$${v}`} />
            <Tooltip formatter={(v) => formatCurrency(v)} />
            <Area type="monotone" dataKey="revenue" stroke="#3b82f6" fill="url(#revGrad)" strokeWidth={2} name="Revenue" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* User growth + Plan distribution side by side */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* User growth bar chart */}
        <div className="card">
          <h3 className="font-semibold text-gray-900 mb-6">User Growth</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={userGrowth}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="newUsers" fill="#8b5cf6" radius={[4, 4, 0, 0]} name="New Users" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Plan distribution pie chart */}
        <div className="card">
          <h3 className="font-semibold text-gray-900 mb-6">Plan Distribution</h3>
          {subStats?.planDistribution?.length > 0 ? (
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie
                  data={subStats.planDistribution}
                  dataKey="count"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {subStats.planDistribution.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-gray-400 text-sm text-center py-16">No subscription data yet</p>
          )}
        </div>
      </div>

      {/* Subscription status breakdown */}
      <div className="card">
        <h3 className="font-semibold text-gray-900 mb-6">Subscription Status Breakdown</h3>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={subStats?.statusBreakdown || []} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis type="number" tick={{ fontSize: 11 }} allowDecimals={false} />
            <YAxis type="category" dataKey="status" tick={{ fontSize: 11 }} width={80} />
            <Tooltip />
            <Bar dataKey="count" fill="#10b981" radius={[0, 4, 4, 0]} name="Count" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default Analytics;
