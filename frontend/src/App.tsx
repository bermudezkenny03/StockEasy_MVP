import { Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './contexts';
import { useAuth } from './hooks';
import LoginPage from './pages/LoginPage';
import Layout from './components/Layout';
import DashboardPage from './pages/DashboardPage';
import ProductsPage from './pages/ProductsPage';
import MovementsPage from './pages/MovementsPage';
import AlertsPage from './pages/AlertsPage';
import ReportsPage from './pages/ReportsPage';

function ProtectedRoute() {
  const auth = useAuth();
  return auth.isAuthenticated ? <Layout /> : <Navigate to="/login" replace />;
}

function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/*" element={<ProtectedRoute />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="productos" element={<ProductsPage />} />
          <Route path="movimientos" element={<MovementsPage />} />
          <Route path="alertas" element={<AlertsPage />} />
          <Route path="reportes" element={<ReportsPage />} />
        </Route>
      </Routes>
    </AuthProvider>
  );
}

export default App;
