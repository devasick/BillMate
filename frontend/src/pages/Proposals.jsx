import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import api from '../services/api';
import { Plus, Eye, Lock } from 'lucide-react';

export default function Proposals() {
  const { isPro } = useAuth();
  const [proposals, setProposals] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isPro) {
      fetchProposals();
    } else {
      setLoading(false);
    }
  }, [isPro]);

  const fetchProposals = async () => {
    try {
      const response = await api.get('/proposals');
      setProposals(response.data.proposals);
    } catch (error) {
      console.error('Error fetching proposals:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!isPro) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-12 bg-white rounded-lg shadow">
            <Lock className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Pro Feature</h2>
            <p className="text-gray-600 mb-6">
              AI-powered proposals are only available for Pro subscribers
            </p>
            <Link
              to="/pricing"
              className="inline-flex items-center px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
            >
              Upgrade to Pro
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">AI Proposals</h1>
            <p className="mt-2 text-gray-600">Generate professional proposals with AI</p>
          </div>
          <Link
            to="/proposals/create"
            className="flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
          >
            <Plus className="w-5 h-5 mr-2" />
            Generate Proposal
          </Link>
        </div>

        {loading ? (
          <div className="text-center py-12">Loading...</div>
        ) : proposals.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg shadow">
            <p className="text-gray-500 mb-4">No proposals yet</p>
            <Link
              to="/proposals/create"
              className="text-indigo-600 hover:text-indigo-700 font-medium"
            >
              Generate your first AI proposal
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {proposals.map((proposal) => (
              <Link
                key={proposal.id}
                to={`/proposals/${proposal.id}`}
                className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition"
              >
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {proposal.title}
                </h3>
                <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                  {proposal.project_description}
                </p>
                {proposal.client_name && (
                  <p className="text-xs text-gray-500 mb-3">
                    For: {proposal.client_name}
                  </p>
                )}
                <div className="flex items-center justify-between">
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    proposal.status === 'sent' ? 'bg-blue-100 text-blue-700' :
                    proposal.status === 'accepted' ? 'bg-green-100 text-green-700' :
                    'bg-gray-100 text-gray-700'
                  }`}>
                    {proposal.status}
                  </span>
                  <span className="text-xs text-gray-500">
                    {new Date(proposal.created_at).toLocaleDateString()}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
