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
    return <Navigate to="/user-member" replace />;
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
    return <Navigate to="/user-admin" replace />;
  }
  
  return <>{children}</>;
};

function App() {
  const { token, user } = useAuthStore();
  
  // Determine which dashboard to show based on role
  const getDashboardRedirect = () => {
    if (!token) return <Navigate to="/login" />;
    
    // Check if user is admin or superadmin
    const isAdmin = user?.role === 'admin' || user?.role === 'superadmin';
    return <Navigate to={isAdmin ? "/user-admin" : "/user-member"} />;
  };

  return (
    <BrowserRouter>
      <Toaster position="top-right" theme="dark" richColors />
      <Routes>
        <Route path="/login" element={token ? getDashboardRedirect() : <Login />} />
        <Route path="/register" element={token ? getDashboardRedirect() : <Register />} />
        <Route path="/create-password" element={token ? getDashboardRedirect() : <CreatePassword />} />
        <Route path="/forgot-password" element={token ? getDashboardRedirect() : <ForgotPassword />} />
        
        {/* Admin module routes */}
        <Route path="/user-admin/*" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
        
        {/* Member module routes */}
        <Route path="/user-member/*" element={<UserRoute><UserDashboard /></UserRoute>} />
        
        {/* Legacy routes - redirect to new structure */}
        <Route path="/dashboard" element={getDashboardRedirect()} />
        <Route path="/user-dashboard" element={<Navigate to="/user-member" replace />} />
        <Route path="/admin-dashboard" element={<Navigate to="/user-admin" replace />} />
        
        {/* Default route */}
        <Route path="/" element={<Navigate to={token ? (user?.role === 'admin' || user?.role === 'superadmin' ? "/user-admin" : "/user-member") : "/login"} />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;

