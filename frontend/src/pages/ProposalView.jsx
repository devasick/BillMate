import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import api from '../services/api';
import { ArrowLeft, Edit2, Save } from 'lucide-react';

export default function ProposalView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [proposal, setProposal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editedContent, setEditedContent] = useState('');

  useEffect(() => {
    fetchProposal();
  }, [id]);

  const fetchProposal = async () => {
    try {
      const response = await api.get(`/proposals/${id}`);
      setProposal(response.data.proposal);
      setEditedContent(response.data.proposal.generated_content);
    } catch (error) {
      console.error('Error fetching proposal:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      await api.put(`/proposals/${id}`, { generated_content: editedContent });
      setProposal({ ...proposal, generated_content: editedContent });
      setEditing(false);
    } catch (error) {
      alert('Failed to save changes');
    }
  };

  const handleStatusChange = async (newStatus) => {
    try {
      await api.put(`/proposals/${id}`, { status: newStatus });
      setProposal({ ...proposal, status: newStatus });
    } catch (error) {
      alert('Failed to update status');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="text-center py-12">Loading...</div>
      </div>
    );
  }

  if (!proposal) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="text-center py-12">Proposal not found</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <button
          onClick={() => navigate('/proposals')}
          className="flex items-center text-gray-600 hover:text-gray-900 mb-6"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Proposals
        </button>

        <div className="bg-white rounded-lg shadow p-8">
          {/* Header */}
          <div className="flex justify-between items-start mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{proposal.title}</h1>
              {proposal.client_name && (
                <p className="text-sm text-gray-600 mt-1">
                  For: {proposal.client_name} {proposal.client_company && `(${proposal.client_company})`}
                </p>
              )}
            </div>
            <div className="flex flex-col items-end space-y-2">
              {!editing ? (
                <button
                  onClick={() => setEditing(true)}
                  className="flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                >
                  <Edit2 className="w-4 h-4 mr-2" />
                  Edit
                </button>
              ) : (
                <button
                  onClick={handleSave}
                  className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                >
                  <Save className="w-4 h-4 mr-2" />
                  Save
                </button>
              )}
              <select
                value={proposal.status}
                onChange={(e) => handleStatusChange(e.target.value)}
                className="border border-gray-300 rounded-md px-3 py-2 text-sm"
              >
                <option value="draft">Draft</option>
                <option value="sent">Sent</option>
                <option value="accepted">Accepted</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
          </div>

          {/* Project Description */}
          <div className="mb-6 p-4 bg-gray-50 rounded-lg">
            <h3 className="font-semibold text-gray-900 mb-2">Original Project Description:</h3>
            <p className="text-gray-700 text-sm whitespace-pre-wrap">{proposal.project_description}</p>
          </div>

          {/* Generated Content */}
          <div className="border-t pt-6">
            <h3 className="font-semibold text-gray-900 mb-4">Proposal Content:</h3>
            {editing ? (
              <textarea
                value={editedContent}
                onChange={(e) => setEditedContent(e.target.value)}
                rows={20}
                className="w-full border border-gray-300 rounded-md px-4 py-3 font-mono text-sm"
              />
            ) : (
              <div className="prose max-w-none">
                <div className="text-gray-700 whitespace-pre-wrap leading-relaxed">
                  {proposal.generated_content}
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="border-t mt-8 pt-6 text-sm text-gray-500">
            <p>Created: {new Date(proposal.created_at).toLocaleString()}</p>
            {proposal.updated_at !== proposal.created_at && (
              <p>Last updated: {new Date(proposal.updated_at).toLocaleString()}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
