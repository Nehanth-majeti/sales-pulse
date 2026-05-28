import React, { useEffect, useState } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import { getRevenueTrend, getSubscriptionStats } from '../../services/analytics.service';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { formatCurrency, formatMonthYear } from '../../utils/helpers';

const COLORS = { active: '#10b981', canceled: '#ef4444', past_due: '#f59e0b', trialing: '#3b82f6', incomplete: '#8b5cf6' };

const Monitoring = () => {
  const [revenue, setRevenue] = useState([]);
  const [subStats, setSubStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getRevenueTrend(), getSubscriptionStats()])
      .then(([rv, ss]) => {
        setRevenue(rv.data.data.map(d => ({ ...d, month: formatMonthYear(d.month) })));
        setSubStats(ss.data.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div>;

  return (
    <div className="space-y-6">
      {/* Revenue line chart */}
      <div className="card">
        <h3 className="font-semibold text-gray-900 mb-6">Revenue & Transaction Trend</h3>
        <ResponsiveContainer width="100%" height={280}>
          <LineChart data={revenue}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis dataKey="month" tick={{ fontSize: 11 }} />
            <YAxis yAxisId="left" tick={{ fontSize: 11 }} tickFormatter={v => `$${v}`} />
            <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11 }} />
            <Tooltip formatter={(v, name) => name === 'revenue' ? formatCurrency(v) : v} />
            <Legend />
            <Line yAxisId="left" type="monotone" dataKey="revenue" stroke="#3b82f6" strokeWidth={2} dot={false} name="Revenue" />
            <Line yAxisId="right" type="monotone" dataKey="transactions" stroke="#10b981" strokeWidth={2} dot={false} name="Transactions" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Subscription status health */}
      <div className="card">
        <h3 className="font-semibold text-gray-900 mb-4">Subscription Health</h3>
        {subStats?.statusBreakdown?.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {subStats.statusBreakdown.map(({ status, count }) => (
              <div key={status} className="bg-gray-50 rounded-xl p-4 text-center border border-gray-100">
                <p className="text-2xl font-bold text-gray-900">{count}</p>
                <span
                  className="badge mt-1"
                  style={{
                    backgroundColor: (COLORS[status] || '#6b7280') + '20',
                    color: COLORS[status] || '#6b7280',
                  }}
                >
                  {status}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-400 text-sm text-center py-8">No subscription data</p>
        )}
      </div>

      {/* Plan distribution table */}
      {subStats?.planDistribution?.length > 0 && (
        <div className="card">
          <h3 className="font-semibold text-gray-900 mb-4">Active Subscriptions by Plan</h3>
          <div className="space-y-3">
            {subStats.planDistribution.map(({ name, count }) => {
              const total = subStats.planDistribution.reduce((s, p) => s + p.count, 0);
              const pct = total > 0 ? Math.round((count / total) * 100) : 0;
              return (
                <div key={name}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-medium text-gray-700">{name}</span>
                    <span className="text-gray-500">{count} ({pct}%)</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2">
                    <div
                      className="bg-blue-500 h-2 rounded-full transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default Monitoring;
