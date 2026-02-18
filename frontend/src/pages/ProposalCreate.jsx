import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import api from '../services/api';
import { Sparkles } from 'lucide-react';

export default function ProposalCreate() {
  const navigate = useNavigate();
  const [clients, setClients] = useState([]);
  const [formData, setFormData] = useState({
    clientId: '',
    title: '',
    projectDescription: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchClients();
  }, []);

  const fetchClients = async () => {
    try {
      const response = await api.get('/clients');
      setClients(response.data.clients);
    } catch (error) {
      console.error('Error fetching clients:', error);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await api.post('/proposals/generate', formData);
      navigate(`/proposals/${response.data.proposal.id}`);
    } catch (err) {
      setError(err.response?.data?.error || err.response?.data?.message || 'Failed to generate proposal');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Generate AI Proposal</h1>
          <p className="mt-2 text-gray-600">
            Describe your project and let AI create a professional proposal
          </p>
        </div>

        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-6 space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Proposal Title *
            </label>
            <input
              type="text"
              name="title"
              required
              value={formData.title}
              onChange={handleChange}
              placeholder="e.g., Website Redesign Proposal"
              className="w-full border border-gray-300 rounded-md px-3 py-2"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Client (optional)
            </label>
            <select
              name="clientId"
              value={formData.clientId}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-md px-3 py-2"
            >
              <option value="">Select a client</option>
              {clients.map((client) => (
                <option key={client.id} value={client.id}>
                  {client.name} {client.company && `- ${client.company}`}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Project Description * (min 20 characters)
            </label>
            <textarea
              name="projectDescription"
              required
              minLength={20}
              value={formData.projectDescription}
              onChange={handleChange}
              rows={8}
              placeholder="Describe the project in detail. Include:&#10;- What the client needs&#10;- Project scope and objectives&#10;- Key deliverables&#10;- Timeline expectations&#10;- Any specific requirements&#10;&#10;The more detail you provide, the better the AI-generated proposal will be."
              className="w-full border border-gray-300 rounded-md px-3 py-2"
            />
            <p className="mt-1 text-xs text-gray-500">
              {formData.projectDescription.length} characters
            </p>
          </div>

          <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4">
            <div className="flex items-start">
              <Sparkles className="w-5 h-5 text-indigo-600 mr-3 mt-0.5" />
              <div className="text-sm text-indigo-900">
                <p className="font-medium mb-1">AI-Powered Generation</p>
                <p className="text-indigo-700">
                  Our AI will analyze your description and create a comprehensive, 
                  professional proposal including executive summary, approach, deliverables, 
                  timeline, and value proposition.
                </p>
              </div>
            </div>
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={() => navigate('/proposals')}
              className="px-6 py-2 border border-gray-300 rounded-md hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex items-center px-6 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 disabled:opacity-50"
            >
              <Sparkles className="w-4 h-4 mr-2" />
              {loading ? 'Generating...' : 'Generate Proposal'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
