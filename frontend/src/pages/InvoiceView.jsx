import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import api from '../services/api';
import { Download, ArrowLeft } from 'lucide-react';

export default function InvoiceView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [invoice, setInvoice] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchInvoice();
  }, [id]);

  const fetchInvoice = async () => {
    try {
      const response = await api.get(`/invoices/${id}`);
      setInvoice(response.data.invoice);
    } catch (error) {
      console.error('Error fetching invoice:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPDF = async () => {
    try {
      const response = await api.get(`/invoices/${id}/pdf`, {
        responseType: 'blob'
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `invoice-${invoice.invoice_number}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      alert('Failed to download PDF');
    }
  };

  const handleStatusChange = async (newStatus) => {
    try {
      await api.patch(`/invoices/${id}/status`, { status: newStatus });
      fetchInvoice();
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

  if (!invoice) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="text-center py-12">Invoice not found</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <button
          onClick={() => navigate('/invoices')}
          className="flex items-center text-gray-600 hover:text-gray-900 mb-6"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Invoices
        </button>

        <div className="bg-white rounded-lg shadow p-8">
          {/* Header */}
          <div className="flex justify-between items-start mb-8">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">INVOICE</h1>
              <p className="text-sm text-gray-600 mt-1">#{invoice.invoice_number}</p>
            </div>
            <div className="flex flex-col items-end space-y-2">
              <button
                onClick={handleDownloadPDF}
                className="flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
              >
                <Download className="w-4 h-4 mr-2" />
                Download PDF
              </button>
              <select
                value={invoice.status}
                onChange={(e) => handleStatusChange(e.target.value)}
                className="border border-gray-300 rounded-md px-3 py-2 text-sm"
              >
                <option value="draft">Draft</option>
                <option value="sent">Sent</option>
                <option value="paid">Paid</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>

          {/* Invoice Details */}
          <div className="grid grid-cols-2 gap-8 mb-8">
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Bill To:</h3>
              {invoice.client_name ? (
                <div className="text-gray-600">
                  <p>{invoice.client_name}</p>
                  {invoice.client_company && <p>{invoice.client_company}</p>}
                  {invoice.client_email && <p>{invoice.client_email}</p>}
                  {invoice.client_phone && <p>{invoice.client_phone}</p>}
                  {invoice.client_address && <p className="text-sm">{invoice.client_address}</p>}
                </div>
              ) : (
                <p className="text-gray-500">No client specified</p>
              )}
            </div>
            <div>
              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Issue Date:</span>
                  <span className="font-medium">{new Date(invoice.issue_date).toLocaleDateString()}</span>
                </div>
                {invoice.due_date && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Due Date:</span>
                    <span className="font-medium">{new Date(invoice.due_date).toLocaleDateString()}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-gray-600">Status:</span>
                  <span className={`font-medium px-2 py-1 rounded-full text-xs ${
                    invoice.status === 'paid' ? 'bg-green-100 text-green-700' :
                    invoice.status === 'sent' ? 'bg-blue-100 text-blue-700' :
                    'bg-gray-100 text-gray-700'
                  }`}>
                    {invoice.status.toUpperCase()}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Items Table */}
          <div className="mb-8">
            <table className="w-full">
              <thead className="border-b-2 border-gray-300">
                <tr>
                  <th className="text-left py-2 font-semibold text-gray-700">Description</th>
                  <th className="text-right py-2 font-semibold text-gray-700 w-24">Qty</th>
                  <th className="text-right py-2 font-semibold text-gray-700 w-32">Price</th>
                  <th className="text-right py-2 font-semibold text-gray-700 w-32">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {invoice.items && invoice.items.length > 0 ? (
                  invoice.items.map((item, index) => (
                    <tr key={index}>
                      <td className="py-3 text-gray-900">{item.description}</td>
                      <td className="py-3 text-right text-gray-600">{item.quantity}</td>
                      <td className="py-3 text-right text-gray-600">€{parseFloat(item.unit_price).toFixed(2)}</td>
                      <td className="py-3 text-right font-medium text-gray-900">€{parseFloat(item.amount || item.gross_amount || 0).toFixed(2)}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="4" className="py-6 text-center text-gray-500">No items found</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div className="flex justify-end mb-8">
            <div className="w-80 space-y-2">
              {/* Net Amount */}
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Net Amount:</span>
                <span className="font-semibold">
                  €{parseFloat(invoice.net_amount || invoice.subtotal || 0).toFixed(2)}
                </span>
              </div>
              
              {/* VAT Line */}
              {(invoice.vat_amount > 0 || invoice.tax_amount > 0) ? (
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">
                    VAT ({invoice.vat_rate || invoice.tax_rate || 0}%):
                  </span>
                  <span className="font-semibold">
                    €{parseFloat(invoice.vat_amount || invoice.tax_amount || 0).toFixed(2)}
                  </span>
                </div>
              ) : (
                <div className="flex justify-between text-sm text-gray-500 italic">
                  <span>
                    {invoice.vat_type === 'kleinunternehmer' && 'VAT exempt (§19 UStG)'}
                    {invoice.vat_type === 'reverse_charge' && 'Reverse Charge (§13b UStG)'}
                    {invoice.vat_type === 'export' && 'Export - 0% VAT'}
                    {!invoice.vat_type && 'No VAT'}
                  </span>
                  <span>€0.00</span>
                </div>
              )}
              
              {/* Gross Total */}
              <div className="flex justify-between text-lg font-bold border-t pt-2">
                <span>Total:</span>
                <span>€{parseFloat(invoice.gross_amount || invoice.total || 0).toFixed(2)}</span>
              </div>
              
              {/* VAT Type Badge */}
              {invoice.vat_type && (
                <div className="text-xs text-center pt-2">
                  <span className={`px-3 py-1 rounded-full font-medium ${
                    invoice.vat_type === 'standard' ? 'bg-blue-100 text-blue-700' :
                    invoice.vat_type === 'kleinunternehmer' ? 'bg-green-100 text-green-700' :
                    invoice.vat_type === 'reverse_charge' ? 'bg-purple-100 text-purple-700' :
                    'bg-gray-100 text-gray-700'
                  }`}>
                    {invoice.vat_type === 'standard' && '🇩🇪 Standard VAT'}
                    {invoice.vat_type === 'kleinunternehmer' && '🏪 Small Business'}
                    {invoice.vat_type === 'reverse_charge' && '🇪🇺 Reverse Charge'}
                    {invoice.vat_type === 'export' && '🌍 Export'}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Notes */}
          {invoice.notes && (
            <div className="border-t pt-6">
              <h3 className="font-semibold text-gray-900 mb-2">Notes:</h3>
              <p className="text-gray-600 text-sm whitespace-pre-wrap">{invoice.notes}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
