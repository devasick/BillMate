import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import api from '../services/api';
import { FileText, Users, FileEdit, Plus, TrendingUp } from 'lucide-react';

export default function Dashboard() {
  const { user, subscription } = useAuth();
  const [stats, setStats] = useState({
    invoices: [],
    clients: [],
    proposals: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [invoicesRes, clientsRes, proposalsRes] = await Promise.all([
        api.get('/invoices'),
        api.get('/clients'),
        subscription?.plan === 'pro' ? api.get('/proposals') : Promise.resolve({ data: { proposals: [] } })
      ]);

      setStats({
        invoices: invoicesRes.data.invoices,
        clients: clientsRes.data.clients,
        proposals: proposalsRes.data.proposals
      });
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const cards = [
    {
      title: 'Invoices',
      count: stats.invoices.length,
      icon: FileText,
      link: '/invoices',
      color: 'bg-blue-500'
    },
    {
      title: 'Clients',
      count: stats.clients.length,
      icon: Users,
      link: '/clients',
      color: 'bg-green-500'
    },
    {
      title: 'Proposals',
      count: stats.proposals.length,
      icon: FileEdit,
      link: '/proposals',
      color: 'bg-purple-500'
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Welcome back, {user?.fullName}! 👋
          </h1>
          <p className="mt-2 text-gray-600">
            Here's what's happening with your business today.
          </p>
        </div>

        {/* Subscription alert for free users */}
        {subscription?.plan === 'free' && (
          <div className="mb-6 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-lg p-6 text-white">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold">Upgrade to Pro</h3>
                <p className="mt-1 text-sm opacity-90">
                  Unlock unlimited invoices and AI-powered proposals
                </p>
                <p className="mt-2 text-xs">
                  {subscription.invoiceCount} / 3 invoices used this month
                </p>
              </div>
              <Link
                to="/pricing"
                className="bg-white text-indigo-600 px-6 py-2 rounded-lg font-semibold hover:bg-gray-100 transition"
              >
                View Plans
              </Link>
            </div>
          </div>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {cards.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.title}
                to={card.link}
                className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">{card.title}</p>
                    <p className="text-3xl font-bold text-gray-900 mt-2">
                      {card.count}
                    </p>
                  </div>
                  <div className={`${card.color} p-3 rounded-lg`}>
                    <Icon className="w-8 h-8 text-white" />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link
              to="/invoices/create"
              className="flex items-center justify-center p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-indigo-500 hover:bg-indigo-50 transition"
            >
              <Plus className="w-5 h-5 mr-2 text-indigo-600" />
              <span className="font-medium text-gray-700">New Invoice</span>
            </Link>
            <Link
              to="/clients"
              className="flex items-center justify-center p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-green-500 hover:bg-green-50 transition"
            >
              <Plus className="w-5 h-5 mr-2 text-green-600" />
              <span className="font-medium text-gray-700">Add Client</span>
            </Link>
            {subscription?.plan === 'pro' && (
              <Link
                to="/proposals/create"
                className="flex items-center justify-center p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-purple-500 hover:bg-purple-50 transition"
              >
                <Plus className="w-5 h-5 mr-2 text-purple-600" />
                <span className="font-medium text-gray-700">Generate Proposal</span>
              </Link>
            )}
          </div>
        </div>

        {/* Recent Invoices */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold">Recent Invoices</h2>
            <Link to="/invoices" className="text-indigo-600 hover:text-indigo-700 text-sm font-medium">
              View all →
            </Link>
          </div>
          {loading ? (
            <p className="text-gray-500">Loading...</p>
          ) : stats.invoices.length === 0 ? (
            <p className="text-gray-500">No invoices yet. Create your first invoice!</p>
          ) : (
            <div className="space-y-3">
              {stats.invoices.slice(0, 5).map((invoice) => (
                <Link
                  key={invoice.id}
                  to={`/invoices/${invoice.id}`}
                  className="block p-4 border rounded-lg hover:bg-gray-50 transition"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-gray-900">{invoice.invoice_number}</p>
                      <p className="text-sm text-gray-500">{invoice.client_name || 'No client'}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-gray-900">€{parseFloat(invoice.total).toFixed(2)}</p>
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        invoice.status === 'paid' ? 'bg-green-100 text-green-700' :
                        invoice.status === 'sent' ? 'bg-blue-100 text-blue-700' :
                        'bg-gray-100 text-gray-700'
                      }`}>
                        {invoice.status}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
