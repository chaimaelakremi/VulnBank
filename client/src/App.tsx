import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import { Spinner } from './components/ui';
import Landing from './pages/Landing';
import Tour from './pages/Tour';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Transfer from './pages/Transfer';
import Statements from './pages/Statements';
import Support from './pages/Support';
import Profile from './pages/Profile';
import Admin from './pages/Admin';
import Solutions from './pages/Solutions';

function Protected({ children }: { children: JSX.Element }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="grid min-h-screen place-items-center"><Spinner /></div>;
  if (!user) return <Navigate to="/login" replace />;
  return <Layout>{children}</Layout>;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Tour />} />
      <Route path="/tour" element={<Tour />} />
      <Route path="/landing" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/app" element={<Protected><Dashboard /></Protected>} />
      <Route path="/app/transfer" element={<Protected><Transfer /></Protected>} />
      <Route path="/app/statements" element={<Protected><Statements /></Protected>} />
      <Route path="/app/support" element={<Protected><Support /></Protected>} />
      <Route path="/app/profile" element={<Protected><Profile /></Protected>} />
      <Route path="/app/admin" element={<Protected><Admin /></Protected>} />
      {/* Hidden private cheat-sheet (not linked in nav). */}
      <Route path="/solutions" element={<Protected><Solutions /></Protected>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
