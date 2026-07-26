import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { RoleProvider, useRole } from './context/RoleContext';
import RoleSelect from './pages/RoleSelect';
import Dashboard from './pages/Dashboard';
import ReturnsList from './pages/ReturnsList';
import ReturnDetail from './pages/ReturnDetail';
import DocumentViewer from './pages/DocumentViewer';
import ClientHome from './pages/ClientHome';
import PlaceholderPage from './pages/PlaceholderPage';

function ProtectedRoute({ children, requireCPA, requireClient }) {
  const { user, isCPA, isClient } = useRole();
  if (!user) return <Navigate to="/" replace />;
  if (requireCPA && !isCPA) return <Navigate to="/client" replace />;
  if (requireClient && !isClient) return <Navigate to="/dashboard" replace />;
  return children;
}

function AppRoutes() {
  const { user } = useRole();

  return (
    <Routes>
      <Route path="/" element={user ? <Navigate to={user.role === 'client' ? '/client' : '/dashboard'} /> : <RoleSelect />} />

      {/* CPA / preparer routes */}
      <Route path="/dashboard" element={<ProtectedRoute requireCPA><Dashboard /></ProtectedRoute>} />
      <Route path="/returns" element={<ProtectedRoute requireCPA><ReturnsList /></ProtectedRoute>} />
      <Route path="/returns/:id" element={<ProtectedRoute><ReturnDetail /></ProtectedRoute>} />
      <Route path="/returns/:returnId/document/:docId" element={<ProtectedRoute><DocumentViewer /></ProtectedRoute>} />
      <Route path="/messages" element={<ProtectedRoute requireCPA><PlaceholderPage title="All Messages" icon="💬" /></ProtectedRoute>} />
      <Route path="/clients" element={<ProtectedRoute requireCPA><PlaceholderPage title="Clients" icon="👥" /></ProtectedRoute>} />
      <Route path="/reports" element={<ProtectedRoute requireCPA><PlaceholderPage title="Reports" icon="📊" /></ProtectedRoute>} />
      <Route path="/settings" element={<ProtectedRoute><PlaceholderPage title="Settings" icon="⚙" /></ProtectedRoute>} />

      {/* Client routes */}
      <Route path="/client" element={<ProtectedRoute requireClient><ClientHome /></ProtectedRoute>} />
      <Route path="/client/documents" element={<ProtectedRoute requireClient><PlaceholderPage title="My Documents" icon="📄" /></ProtectedRoute>} />
      <Route path="/client/messages" element={<ProtectedRoute requireClient><PlaceholderPage title="Messages" icon="💬" /></ProtectedRoute>} />
      <Route path="/client/history" element={<ProtectedRoute requireClient><PlaceholderPage title="Tax History" icon="🗓" /></ProtectedRoute>} />

      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}

export default function App() {
  return (
    <HashRouter>
      <RoleProvider>
        <AppRoutes />
      </RoleProvider>
    </HashRouter>
  );
}
