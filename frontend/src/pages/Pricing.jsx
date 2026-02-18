import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import api from '../services/api';
import { Check, Sparkles } from 'lucide-react';

export default function Pricing() {
  const { subscription } = useAuth();
  const [loading, setLoading] = useState(false);

  const handleUpgrade = async () => {
    setLoading(true);
    try {
      const response = await api.post('/subscriptions/checkout');
      window.location.href = response.data.sessionUrl;
    } catch (error) {
      alert('Failed to create checkout session');
      setLoading(false);
    }
  };

  const handleManageSubscription = async () => {
    setLoading(true);
    try {
      const response = await api.post('/subscriptions/portal');
      window.location.href = response.data.sessionUrl;
    } catch (error) {
      alert('Failed to open billing portal');
      setLoading(false);
    }
  };

  const plans = [
    {
      name: 'Free',
      price: '€0',
      period: 'forever',
      description: 'Perfect for getting started',
      features: [
        '3 invoices per month',
        'Basic client management',
        'PDF invoice export',
        'Email support'
      ],
      current: subscription?.plan === 'free'
    },
    {
      name: 'Pro',
      price: '€19',
      period: 'per month',
      description: 'For serious freelancers',
      features: [
        'Unlimited invoices',
        'Unlimited clients',
        'AI-powered proposals',
        'PDF export',
        'Priority support',
        'Advanced analytics (coming soon)'
      ],
      current: subscription?.plan === 'pro',
      highlighted: true
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Simple, Transparent Pricing
          </h1>
          <p className="text-xl text-gray-600">
            Choose the plan that's right for your business
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`bg-white rounded-lg shadow-lg p-8 ${
                plan.highlighted ? 'ring-2 ring-indigo-600 relative' : ''
              }`}
            >
              {plan.highlighted && (
                <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                  <span className="bg-indigo-600 text-white px-4 py-1 rounded-full text-sm font-semibold">
                    Most Popular
                  </span>
                </div>
              )}

              <div className="text-center mb-6">
                <h3 className="text-2xl font-bold text-gray-900 mb-2">{plan.name}</h3>
                <div className="flex items-baseline justify-center mb-2">
                  <span className="text-5xl font-extrabold text-gray-900">{plan.price}</span>
                  <span className="ml-2 text-gray-600">/{plan.period}</span>
                </div>
                <p className="text-gray-600">{plan.description}</p>
              </div>

              <ul className="space-y-3 mb-8">
                {plan.features.map((feature, index) => (
                  <li key={index} className="flex items-center">
                    <Check className="w-5 h-5 text-green-500 mr-3 flex-shrink-0" />
                    <span className="text-gray-700">{feature}</span>
                  </li>
                ))}
              </ul>

              {plan.current ? (
                <div>
                  <button
                    disabled
                    className="w-full py-3 px-6 rounded-lg font-semibold bg-gray-100 text-gray-500 cursor-not-allowed"
                  >
                    Current Plan
                  </button>
                  {plan.name === 'Pro' && (
                    <button
                      onClick={handleManageSubscription}
                      disabled={loading}
                      className="w-full mt-3 py-2 px-6 rounded-lg font-semibold text-indigo-600 hover:bg-indigo-50 border border-indigo-200"
                    >
                      Manage Subscription
                    </button>
                  )}
                </div>
              ) : plan.name === 'Pro' ? (
                <button
                  onClick={handleUpgrade}
                  disabled={loading}
                  className="w-full py-3 px-6 rounded-lg font-semibold text-white bg-indigo-600 hover:bg-indigo-700 transition disabled:opacity-50 flex items-center justify-center"
                >
                  <Sparkles className="w-5 h-5 mr-2" />
                  {loading ? 'Loading...' : 'Upgrade to Pro'}
                </button>
              ) : (
                <button
                  disabled
                  className="w-full py-3 px-6 rounded-lg font-semibold border border-gray-300 text-gray-700 hover:bg-gray-50"
                >
                  Current Plan
                </button>
              )}
            </div>
          ))}
        </div>

        {/* FAQ Section */}
        <div className="mt-16 max-w-3xl mx-auto">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">
            Frequently Asked Questions
          </h2>
          <div className="space-y-4">
            <div className="bg-white rounded-lg p-6">
              <h3 className="font-semibold text-gray-900 mb-2">
                Can I cancel anytime?
              </h3>
              <p className="text-gray-600">
                Yes! You can cancel your Pro subscription anytime. You'll continue to have access 
                until the end of your billing period.
              </p>
            </div>
            <div className="bg-white rounded-lg p-6">
              <h3 className="font-semibold text-gray-900 mb-2">
                What payment methods do you accept?
              </h3>
              <p className="text-gray-600">
                We accept all major credit cards through Stripe, our secure payment processor.
              </p>
            </div>
            <div className="bg-white rounded-lg p-6">
              <h3 className="font-semibold text-gray-900 mb-2">
                How does the free trial work?
              </h3>
              <p className="text-gray-600">
                All new users start with the free plan. You can upgrade to Pro at any time to 
                unlock unlimited invoices and AI proposals.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
