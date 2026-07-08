import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Login from './pages/Login';
import ForgotPassword from './pages/ForgotPassword';
import Dashboard from './pages/Dashboard';
import CaseManagement from './pages/CaseManagement';
import SuspectProfile from './pages/SuspectProfile';
import EvidenceUpload from './pages/EvidenceUpload';
import SocialMediaAnalysis from './pages/SocialMediaAnalysis';
import NetworkGraph from './pages/NetworkGraph';
import Alerts from './pages/Alerts';
import Analytics from './pages/Analytics';
import Reports from './pages/Reports';
import AuditLogs from './pages/AuditLogs';
import Settings from './pages/Settings';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        
        {/* Protected Investigation Dashboard Routes */}
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="cases" element={<CaseManagement />} />
          <Route path="suspects" element={<SuspectProfile />} />
          <Route path="evidence" element={<EvidenceUpload />} />
          <Route path="social-profiles" element={<SocialMediaAnalysis />} />
          <Route path="ai-analysis" element={<EvidenceUpload />} /> {/* Combined view in Evidence */}
          <Route path="network-graph" element={<NetworkGraph />} />
          <Route path="alerts" element={<Alerts />} />
          <Route path="analytics" element={<Analytics />} />
          <Route path="reports" element={<Reports />} />
          <Route path="audit-logs" element={<AuditLogs />} />
          <Route path="settings" element={<Settings />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
