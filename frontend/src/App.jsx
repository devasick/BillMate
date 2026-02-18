import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { PrivateRoute } from './components/PrivateRoute';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Clients from './pages/Clients';
import Invoices from './pages/Invoices';
import InvoiceCreate from './pages/InvoiceCreate';
import InvoiceView from './pages/InvoiceView';
import Proposals from './pages/Proposals';
import ProposalCreate from './pages/ProposalCreate';
import ProposalView from './pages/ProposalView';
import Pricing from './pages/Pricing';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
          <Route path="/clients" element={<PrivateRoute><Clients /></PrivateRoute>} />
          <Route path="/invoices" element={<PrivateRoute><Invoices /></PrivateRoute>} />
          <Route path="/invoices/create" element={<PrivateRoute><InvoiceCreate /></PrivateRoute>} />
          <Route path="/invoices/:id" element={<PrivateRoute><InvoiceView /></PrivateRoute>} />
          <Route path="/proposals" element={<PrivateRoute><Proposals /></PrivateRoute>} />
          <Route path="/proposals/create" element={<PrivateRoute><ProposalCreate /></PrivateRoute>} />
          <Route path="/proposals/:id" element={<PrivateRoute><ProposalView /></PrivateRoute>} />
          <Route path="/pricing" element={<PrivateRoute><Pricing /></PrivateRoute>} />
          
          <Route path="/" element={<Navigate to="/dashboard" />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
