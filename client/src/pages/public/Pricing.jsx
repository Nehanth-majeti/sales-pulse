import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';
import { getPlans } from '../../services/billing.service';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { formatCurrency } from '../../utils/helpers';

const Pricing = () => {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getPlans()
      .then(({ data }) => setPlans(data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="py-16 px-6">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-14">
          <h1 className="text-4xl font-extrabold text-gray-900 mb-3">Simple, transparent pricing</h1>
          <p className="text-gray-500 text-lg">Start free, scale as you grow. Cancel anytime.</p>
        </div>

        {loading ? (
          <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {plans.map((plan, i) => {
              const isPopular = i === 1;
              return (
                <div
                  key={plan._id}
                  className={`relative rounded-2xl border-2 p-8 ${isPopular ? 'border-blue-500 shadow-xl' : 'border-gray-200 bg-white'}`}
                >
                  {isPopular && (
                    <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                      <span className="bg-blue-500 text-white text-xs font-bold px-4 py-1.5 rounded-full">MOST POPULAR</span>
                    </div>
                  )}

                  <h3 className="text-xl font-bold text-gray-900">{plan.name}</h3>
                  <div className="mt-3 mb-6">
                    <span className="text-4xl font-extrabold text-gray-900">{formatCurrency(plan.price)}</span>
                    <span className="text-gray-400">/{plan.billingCycle}</span>
                  </div>

                  <ul className="space-y-3 mb-8">
                    {plan.features.map(f => (
                      <li key={f} className="flex items-start gap-2 text-sm text-gray-600">
                        <Check size={16} className="text-green-500 mt-0.5 shrink-0" />
                        {f}
                      </li>
                    ))}
                  </ul>

                  <Link
                    to="/register"
                    className={`block w-full text-center py-3 rounded-xl font-bold text-sm transition-colors ${
                      isPopular ? 'bg-blue-600 text-white hover:bg-blue-700' : 'bg-gray-100 text-gray-900 hover:bg-gray-200'
                    }`}
                  >
                    Get started
                  </Link>
                </div>
              );
            })}
          </div>
        )}

        {/* FAQ */}
        <div className="mt-20">
          <h2 className="text-2xl font-bold text-gray-900 text-center mb-10">Frequently asked questions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl mx-auto">
            {[
              ['Can I change plans?', 'Yes, upgrade or downgrade at any time. Changes take effect immediately.'],
              ['Is there a free trial?', 'Yes, all plans come with a 14-day free trial, no credit card required.'],
              ['How does billing work?', 'You are billed monthly. We use Stripe for secure payment processing.'],
              ['Can I cancel anytime?', 'Absolutely. Cancel from your dashboard at any time. No questions asked.'],
            ].map(([q, a]) => (
              <div key={q} className="card">
                <p className="font-semibold text-gray-900 mb-1 text-sm">{q}</p>
                <p className="text-sm text-gray-500">{a}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Pricing;
