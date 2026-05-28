import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, Calendar, AlertCircle, CheckCircle } from 'lucide-react';
import {
  getMySubscription,
  cancelSubscription,
  resumeSubscription,
} from '../../services/billing.service';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import Modal from '../../components/ui/Modal';
import { formatCurrency, formatDate, getStatusColor } from '../../utils/helpers';
import toast from 'react-hot-toast';

const Subscription = () => {
  const [subscription, setSub] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);

  const load = () => {
    getMySubscription()
      .then(({ data }) => setSub(data.subscription))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleCancel = async () => {
    setActionLoading(true);
    try {
      await cancelSubscription();
      toast.success('Subscription scheduled for cancellation');
      setShowCancelModal(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to cancel');
    } finally {
      setActionLoading(false);
    }
  };

  const handleResume = async () => {
    setActionLoading(true);
    try {
      await resumeSubscription();
      toast.success('Subscription resumed!');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to resume');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) return <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div>;

  if (!subscription) {
    return (
      <div className="card text-center py-16 max-w-md mx-auto">
        <Package size={40} className="text-gray-300 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-gray-900 mb-2">No Active Subscription</h3>
        <p className="text-gray-500 text-sm mb-6">Choose a plan to unlock all features.</p>
        <Link to="/billing" className="btn-primary">Browse Plans</Link>
      </div>
    );
  }

  const plan = subscription.planId;

  return (
    <div className="max-w-2xl space-y-6">
      {/* Status banner */}
      {subscription.cancelAtPeriodEnd && (
        <div className="flex items-center gap-3 bg-yellow-50 border border-yellow-200 rounded-xl p-4">
          <AlertCircle size={18} className="text-yellow-600 shrink-0" />
          <div>
            <p className="text-sm font-medium text-yellow-800">Subscription ending soon</p>
            <p className="text-xs text-yellow-600">
              Your subscription will end on {formatDate(subscription.currentPeriodEnd)}.
            </p>
          </div>
          <button onClick={handleResume} disabled={actionLoading} className="ml-auto btn-primary text-xs py-1.5 px-3 shrink-0">
            {actionLoading ? '...' : 'Resume'}
          </button>
        </div>
      )}

      {/* Plan details */}
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-semibold text-gray-900">Current Plan</h3>
          <span className={getStatusColor(subscription.status)}>{subscription.status}</span>
        </div>

        <div className="grid grid-cols-2 gap-y-4 text-sm">
          <div>
            <p className="text-gray-500">Plan name</p>
            <p className="font-semibold text-gray-900 mt-0.5">{plan?.name}</p>
          </div>
          <div>
            <p className="text-gray-500">Price</p>
            <p className="font-semibold text-gray-900 mt-0.5">
              {formatCurrency(plan?.price)}/{plan?.billingCycle}
            </p>
          </div>
          <div>
            <p className="text-gray-500">Period start</p>
            <p className="font-medium mt-0.5">{formatDate(subscription.currentPeriodStart)}</p>
          </div>
          <div>
            <p className="text-gray-500">Period end</p>
            <p className="font-medium mt-0.5">{formatDate(subscription.currentPeriodEnd)}</p>
          </div>
        </div>

        {plan?.features?.length > 0 && (
          <div className="mt-6 border-t border-gray-100 pt-4">
            <p className="text-sm text-gray-500 mb-3">Included features</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {plan.features.map((f) => (
                <div key={f} className="flex items-center gap-2 text-sm text-gray-700">
                  <CheckCircle size={14} className="text-green-500 shrink-0" />
                  {f}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="card">
        <h3 className="font-semibold text-gray-900 mb-4">Manage Subscription</h3>
        <div className="flex flex-wrap gap-3">
          <Link to="/billing" className="btn-primary text-sm">Upgrade Plan</Link>
          {!subscription.cancelAtPeriodEnd && subscription.status === 'active' && (
            <button
              onClick={() => setShowCancelModal(true)}
              className="btn-danger text-sm"
            >
              Cancel Subscription
            </button>
          )}
        </div>
        <p className="text-xs text-gray-400 mt-3">
          Cancellation takes effect at the end of your current billing period.
        </p>
      </div>

      {/* Cancel confirm modal */}
      <Modal isOpen={showCancelModal} onClose={() => setShowCancelModal(false)} title="Cancel Subscription" size="sm">
        <div className="space-y-4">
          <p className="text-sm text-gray-600">
            Are you sure you want to cancel? You'll keep access until{' '}
            <strong>{formatDate(subscription.currentPeriodEnd)}</strong>.
          </p>
          <div className="flex gap-3 justify-end">
            <button onClick={() => setShowCancelModal(false)} className="btn-secondary text-sm">Keep Plan</button>
            <button onClick={handleCancel} disabled={actionLoading} className="btn-danger text-sm">
              {actionLoading ? 'Canceling...' : 'Yes, Cancel'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Subscription;
