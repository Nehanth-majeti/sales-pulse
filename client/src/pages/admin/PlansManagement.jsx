import React, { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Check } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { getPlans } from '../../services/billing.service';
import { createPlan, updatePlan, deletePlan } from '../../services/admin.service';
import Modal from '../../components/ui/Modal';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { formatCurrency } from '../../utils/helpers';
import toast from 'react-hot-toast';

const defaultValues = { name: '', price: '', billingCycle: 'monthly', features: '', stripePriceId: '', order: 0 };

const PlansManagement = () => {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm({ defaultValues });

  const load = () => {
    setLoading(true);
    getPlans()
      .then(({ data }) => setPlans(data.data))
      .catch(() => toast.error('Failed to load plans'))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const openCreate = () => { setEditTarget(null); reset(defaultValues); setModalOpen(true); };
  const openEdit = (plan) => {
    setEditTarget(plan);
    reset({
      name: plan.name,
      price: plan.price,
      billingCycle: plan.billingCycle,
      features: plan.features.join('\n'),
      stripePriceId: plan.stripePriceId || '',
      order: plan.order || 0,
    });
    setModalOpen(true);
  };

  const onSubmit = async (data) => {
    setActionLoading(true);
    const payload = {
      ...data,
      price: parseFloat(data.price),
      features: data.features.split('\n').map(f => f.trim()).filter(Boolean),
    };
    try {
      if (editTarget) {
        await updatePlan(editTarget._id, payload);
        toast.success('Plan updated');
      } else {
        await createPlan(payload);
        toast.success('Plan created');
      }
      setModalOpen(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save plan');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async () => {
    setActionLoading(true);
    try {
      await deletePlan(deleteTarget._id);
      toast.success('Plan deleted');
      setDeleteTarget(null);
      load();
    } catch { toast.error('Failed to delete plan'); }
    finally { setActionLoading(false); }
  };

  if (loading) return <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div>;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Plans</h2>
          <p className="text-sm text-gray-500">{plans.length} active plans</p>
        </div>
        <button onClick={openCreate} className="btn-primary flex items-center gap-2 text-sm">
          <Plus size={16} /> New Plan
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {plans.map(plan => (
          <div key={plan._id} className="card relative hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between mb-3">
              <div>
                <h3 className="font-bold text-gray-900 text-lg">{plan.name}</h3>
                <p className="text-sm text-gray-500">{plan.billingCycle}</p>
              </div>
              <div className="flex gap-1">
                <button onClick={() => openEdit(plan)} className="p-1.5 rounded-lg hover:bg-blue-50 text-blue-600 transition-colors">
                  <Pencil size={14} />
                </button>
                <button onClick={() => setDeleteTarget(plan)} className="p-1.5 rounded-lg hover:bg-red-50 text-red-500 transition-colors">
                  <Trash2 size={14} />
                </button>
              </div>
            </div>

            <p className="text-3xl font-extrabold text-gray-900 mb-4">
              {formatCurrency(plan.price)}<span className="text-sm text-gray-400 font-normal">/mo</span>
            </p>

            <ul className="space-y-1.5">
              {plan.features.map(f => (
                <li key={f} className="flex items-center gap-2 text-sm text-gray-600">
                  <Check size={13} className="text-green-500 shrink-0" />
                  {f}
                </li>
              ))}
            </ul>

            {plan.stripePriceId && (
              <p className="mt-3 text-xs text-gray-400 truncate">
                Stripe: {plan.stripePriceId}
              </p>
            )}
          </div>
        ))}

        {plans.length === 0 && (
          <div className="col-span-3 card text-center py-16">
            <p className="text-gray-400">No plans yet. Create your first plan.</p>
          </div>
        )}
      </div>

      {/* Create/Edit modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editTarget ? 'Edit Plan' : 'Create Plan'}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Plan Name</label>
              <input className={`input ${errors.name ? 'border-red-500' : ''}`} placeholder="e.g. Pro"
                {...register('name', { required: 'Required' })} />
              {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Price (USD)</label>
              <input type="number" step="0.01" className={`input ${errors.price ? 'border-red-500' : ''}`} placeholder="29.00"
                {...register('price', { required: 'Required', min: { value: 0, message: 'Must be positive' } })} />
              {errors.price && <p className="text-red-500 text-xs mt-1">{errors.price.message}</p>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Billing Cycle</label>
              <select className="input" {...register('billingCycle')}>
                <option value="monthly">Monthly</option>
                <option value="yearly">Yearly</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Display Order</label>
              <input type="number" className="input" {...register('order')} />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Stripe Price ID</label>
            <input className="input" placeholder="price_xxxxx" {...register('stripePriceId')} />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Features <span className="text-gray-400 font-normal">(one per line)</span>
            </label>
            <textarea
              className="input h-28 resize-none"
              placeholder={"Up to 5 users\n10GB storage\nBasic analytics"}
              {...register('features')}
            />
          </div>

          <div className="flex gap-3 justify-end pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary text-sm">Cancel</button>
            <button type="submit" disabled={actionLoading} className="btn-primary text-sm">
              {actionLoading ? 'Saving...' : editTarget ? 'Update Plan' : 'Create Plan'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete modal */}
      <Modal isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Delete Plan" size="sm">
        <div className="space-y-4">
          <p className="text-sm text-gray-600">
            Delete plan <strong>{deleteTarget?.name}</strong>? This will not cancel active subscriptions.
          </p>
          <div className="flex gap-3 justify-end">
            <button onClick={() => setDeleteTarget(null)} className="btn-secondary text-sm">Cancel</button>
            <button onClick={handleDelete} disabled={actionLoading} className="btn-danger text-sm">
              {actionLoading ? 'Deleting...' : 'Delete'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default PlansManagement;
