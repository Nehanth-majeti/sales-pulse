import React, { useEffect, useState, useCallback } from 'react';
import { getAdminSubscriptions } from '../../services/admin.service';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { formatCurrency, formatDate, getStatusColor } from '../../utils/helpers';
import toast from 'react-hot-toast';

const STATUSES = ['active', 'canceled', 'past_due', 'trialing', 'incomplete'];

const SubscriptionsManagement = () => {
  const [subs, setSubs] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');

  const load = useCallback((page = 1) => {
    setLoading(true);
    getAdminSubscriptions({ page, limit: 15, status: statusFilter })
      .then(({ data }) => {
        setSubs(data.data);
        setPagination(data.pagination);
      })
      .catch(() => toast.error('Failed to load subscriptions'))
      .finally(() => setLoading(false));
  }, [statusFilter]);

  useEffect(() => { load(1); }, [load]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">All Subscriptions</h2>
          <p className="text-sm text-gray-500">{pagination.total} total</p>
        </div>
        <select
          className="input w-48"
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
        >
          <option value="">All statuses</option>
          {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      <div className="card p-0 overflow-hidden">
        {loading ? (
          <div className="flex justify-center py-16"><LoadingSpinner /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="bg-gray-50">
                <tr>
                  {['User', 'Plan', 'Status', 'Period Start', 'Period End', 'Cancel at End'].map(h => (
                    <th key={h} className="text-left text-xs font-medium text-gray-500 px-4 py-3 uppercase">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {subs.map(s => (
                  <tr key={s._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3">
                      <p className="text-sm font-medium text-gray-900">{s.userId?.name || '—'}</p>
                      <p className="text-xs text-gray-400">{s.userId?.email}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-sm font-medium text-gray-900">{s.planId?.name || '—'}</p>
                      <p className="text-xs text-gray-400">{s.planId?.price ? formatCurrency(s.planId.price) + '/mo' : ''}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span className={getStatusColor(s.status)}>{s.status}</span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">{s.currentPeriodStart ? formatDate(s.currentPeriodStart) : '—'}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{s.currentPeriodEnd ? formatDate(s.currentPeriodEnd) : '—'}</td>
                    <td className="px-4 py-3">
                      <span className={s.cancelAtPeriodEnd ? 'badge-yellow' : 'badge-gray'}>
                        {s.cancelAtPeriodEnd ? 'Yes' : 'No'}
                      </span>
                    </td>
                  </tr>
                ))}
                {subs.length === 0 && (
                  <tr><td colSpan={6} className="text-center py-10 text-gray-400 text-sm">No subscriptions found</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {pagination.pages > 1 && (
          <div className="px-4 py-3 border-t border-gray-100 flex items-center justify-between">
            <span className="text-sm text-gray-500">Page {pagination.page} of {pagination.pages}</span>
            <div className="flex gap-2">
              <button disabled={pagination.page <= 1} onClick={() => load(pagination.page - 1)}
                className="btn-secondary text-xs py-1 px-3 disabled:opacity-40">Prev</button>
              <button disabled={pagination.page >= pagination.pages} onClick={() => load(pagination.page + 1)}
                className="btn-secondary text-xs py-1 px-3 disabled:opacity-40">Next</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SubscriptionsManagement;
