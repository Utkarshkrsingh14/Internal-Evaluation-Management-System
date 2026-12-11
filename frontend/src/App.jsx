import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import EvaluatorDashboard from './pages/EvaluatorDashboard';
import EvaluationForm from './pages/EvaluationForm';
import AdminDashboard from './pages/AdminDashboard';

function Home() {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading-screen"><div><div className="loader" />Checking session</div></div>;
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={user.role === 'ADMIN' ? '/admin' : '/evaluator'} replace />;
}

export default function App() {
  return (
    <>
      <Navbar />
      <main className="container page-enter">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/evaluator" element={<ProtectedRoute roles={['EVALUATOR']}><EvaluatorDashboard /></ProtectedRoute>} />
          <Route path="/evaluator/evaluate/:id" element={<ProtectedRoute roles={['EVALUATOR']}><EvaluationForm /></ProtectedRoute>} />
          <Route path="/admin" element={<ProtectedRoute roles={['ADMIN']}><AdminDashboard /></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </>
  );
}