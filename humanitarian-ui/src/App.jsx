import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/authStore';
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';
import Layout from './components/Layout';
import RequestsBoard from './pages/Requests/RequestsBoard';
import RequestDetails from './pages/Requests/RequestDetails';
import WarehousesList from './pages/Warehouses/WarehousesList';
import WarehouseDetails from './pages/Warehouses/WarehouseDetails';
import AnalyticsDashboard from './pages/Analytics/AnalyticsDashboard';
import AdminPanel from './pages/Admin/AdminPanel';
import UserProfile from './pages/Profile/UserProfile';
import PublicProfile from './pages/Profile/PublicProfile'; // Для просмотра профилей других волонтеров
import AuditFeed from './pages/Audit/AuditFeed';
import Dictionaries from './pages/Dictionaries/Dictionaries';

const ProtectedRoute = ({ children }) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  return isAuthenticated ? children : <Navigate to="/login" replace />;
};

function App() {
  const checkAuth = useAuthStore((state) => state.checkAuth);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={isAuthenticated ? <Navigate to="/analytics" replace /> : <Login />} />
        <Route path="/register" element={isAuthenticated ? <Navigate to="/analytics" replace /> : <Register />} />

        <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
            <Route index element={<Navigate to="/analytics" replace />} />

            <Route path="analytics" element={<AnalyticsDashboard />} />

            <Route path="requests" element={<RequestsBoard />} />
            <Route path="requests/:id" element={<RequestDetails />} />

            <Route path="warehouses" element={<WarehousesList />} />
            <Route path="warehouses/:id" element={<WarehouseDetails />} />

            <Route path="admin" element={<AdminPanel />} />

            <Route path="profile" element={<UserProfile />} />
            <Route path="user/:username" element={<PublicProfile />} />

            <Route path="audit" element={<AuditFeed />} />
            <Route path="dictionaries" element={<Dictionaries />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;