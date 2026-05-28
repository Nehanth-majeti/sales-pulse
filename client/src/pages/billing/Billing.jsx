import React, { useEffect, useState } from 'react';
import { Check, Download, ExternalLink } from 'lucide-react';
import { getPlans, createCheckout, getInvoices } from '../../services/billing.service';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { formatCurrency, formatDate, getStatusColor } from '../../utils/helpers';
import toast from 'react-hot-toast';

const Billing = () => {
  const [plans, setPlans] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [checkoutLoading, setCheckoutLoading] = useState(null);

  useEffect(() => {
    Promise.all([getPlans(), getInvoices()])
      .then(([plansRes, invRes]) => {
        setPlans(plansRes.data.data);
        setInvoices(invRes.data.invoices || []);
      })
      .catch(() => toast.error('Failed to load billing info'))
      .finally(() => setLoading(false));
  }, []);

  const handleCheckout = async (planId) => {
    setCheckoutLoading(planId);
    try {
      const { data } = await createCheckout(planId);
      window.location.href = data.url;
    } catch (err) {
      toast.error(err.response?.data?.message || 'Checkout failed');
    } finally {
      setCheckoutLoading(null);
    }
  };

  if (loading) return <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div>;

  return (
    <div className="space-y-8">
      {/* Plans */}
      <div>
        <h2 className="text-xl font-semibold text-gray-900 mb-1">Choose a Plan</h2>
        <p className="text-gray-500 text-sm mb-6">Upgrade or change your subscription at any time.</p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {plans.map((plan, i) => {
            const isPopular = i === 1;
            return (
              <div
                key={plan._id}
                className={`relative rounded-xl border-2 p-6 transition-shadow hover:shadow-md ${
                  isPopular ? 'border-blue-500 shadow-md' : 'border-gray-200 bg-white'
                }`}
              >
                {isPopular && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-blue-500 text-white text-xs font-bold px-3 py-1 rounded-full">
                    Most Popular
                  </span>
                )}
                <h3 className="text-lg font-bold text-gray-900">{plan.name}</h3>
                <div className="mt-2 mb-4">
                  <span className="text-3xl font-extrabold text-gray-900">
                    {formatCurrency(plan.price)}
                  </span>
                  <span className="text-gray-500 text-sm">/{plan.billingCycle}</span>
                </div>

                <ul className="space-y-2 mb-6">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm text-gray-600">
                      <Check size={14} className="text-green-500 shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>

                <button
                  onClick={() => handleCheckout(plan._id)}
                  disabled={checkoutLoading === plan._id}
                  className={`w-full py-2.5 rounded-lg font-semibold text-sm transition-colors ${
                    isPopular
                      ? 'bg-blue-600 text-white hover:bg-blue-700'
                      : 'bg-gray-100 text-gray-900 hover:bg-gray-200'
                  } disabled:opacity-50`}
                >
                  {checkoutLoading === plan._id ? 'Loading...' : `Get ${plan.name}`}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Invoices */}
      <div className="card">
        <h3 className="font-semibold text-gray-900 mb-4">Invoice History</h3>
        {invoices.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="text-left text-xs font-medium text-gray-500 pb-3 uppercase">Date</th>
                  <th className="text-left text-xs font-medium text-gray-500 pb-3 uppercase">Amount</th>
                  <th className="text-left text-xs font-medium text-gray-500 pb-3 uppercase">Status</th>
                  <th className="text-left text-xs font-medium text-gray-500 pb-3 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {invoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-gray-50">
                    <td className="py-3 text-sm text-gray-700">{formatDate(inv.date)}</td>
                    <td className="py-3 text-sm font-medium text-gray-900">
                      {formatCurrency(inv.amount, inv.currency?.toUpperCase())}
                    </td>
                    <td className="py-3">
                      <span className={getStatusColor(inv.status)}>{inv.status}</span>
                    </td>
                    <td className="py-3">
                      <div className="flex items-center gap-2">
                        {inv.url && (
                          <a href={inv.url} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline text-xs flex items-center gap-1">
                            <ExternalLink size={12} /> View
                          </a>
                        )}
                        {inv.pdf && (
                          <a href={inv.pdf} target="_blank" rel="noreferrer" className="text-gray-600 hover:underline text-xs flex items-center gap-1">
                            <Download size={12} /> PDF
                          </a>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-gray-500 text-sm text-center py-6">No invoices yet</p>
        )}
      </div>
    </div>
  );
};

export default Billing;
