
import React, { useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { useAuth } from './contexts/AuthContext';
import DashboardPage from './pages/DashboardPage';
import WidgetPage from './pages/WidgetPage';
import { AuthPage } from './pages/AuthPage';
import { initializeStorage } from './services/init';

const ProtectedRoute: React.FC<{ element: React.ReactElement }> = ({ element }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return user ? element : <Navigate to="/auth" replace />;
};

const AppRoutes: React.FC = () => {
  return (
    <Routes>
      <Route path="/auth" element={<AuthPage />} />
      <Route path="/widget" element={<WidgetPage />} />
      <Route path="/*" element={<ProtectedRoute element={<DashboardPage />} />} />
    </Routes>
  );
};

const App: React.FC = () => {
  useEffect(() => {
    // Initialize storage buckets on app startup
    initializeStorage();
  }, []);

  return (
    <AuthProvider>
      <HashRouter>
        <AppRoutes />
      </HashRouter>
    </AuthProvider>
  );
};

export default App;
