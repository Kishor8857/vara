import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'sonner';
import Login from './pages/Login';
import Register from './pages/Register';
import CreatePassword from './pages/create-password';
import ForgotPassword from './pages/ForgotPassword';
import UserDashboard from './pages/UserDashboard';
import AdminDashboard from './pages/AdminDashboard';
import { useAuthStore } from './store/authStore';

// Protected Route component - basic token check
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { token } = useAuthStore();
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
};

// Admin Protected Route - requires admin or superadmin role
const AdminRoute = ({ children }: { children: React.ReactNode }) => {
  const { token, user } = useAuthStore();
  const isAdmin = user?.role === 'admin' || user?.role === 'superadmin';
  
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  
  if (!isAdmin) {
    return <Navigate to="/user-dashboard" replace />;
  }
  
  return <>{children}</>;
};

// User Protected Route - requires non-admin role
const UserRoute = ({ children }: { children: React.ReactNode }) => {
  const { token, user } = useAuthStore();
  const isAdmin = user?.role === 'admin' || user?.role === 'superadmin';
  
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  
  if (isAdmin) {
    return <Navigate to="/admin-dashboard" replace />;
  }
  
  return <>{children}</>;
};

function App() {
  const { token, user } = useAuthStore();
  
  // Determine which dashboard to show based on role
  const getDashboardComponent = () => {
    if (!token) return <Navigate to="/login" />;
    
    // Check if user is admin or superadmin
    const isAdmin = user?.role === 'admin' || user?.role === 'superadmin';
    return isAdmin ? <AdminDashboard /> : <UserDashboard />;
  };

  return (
    <BrowserRouter>
      <Toaster position="top-right" theme="dark" richColors />
      <Routes>
        <Route path="/login" element={token ? <Navigate to="/dashboard" /> : <Login />} />
        <Route path="/register" element={token ? <Navigate to="/dashboard" /> : <Register />} />
        <Route path="/create-password" element={token ? <Navigate to="/dashboard" /> : <CreatePassword />} />
        <Route path="/forgot-password" element={token ? <Navigate to="/dashboard" /> : <ForgotPassword />} />
        <Route path="/dashboard" element={getDashboardComponent()} />
        <Route path="/user-dashboard" element={<UserRoute><UserDashboard /></UserRoute>} />
        <Route path="/admin-dashboard" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
        <Route path="/" element={<Navigate to={token ? "/dashboard" : "/login"} />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;

