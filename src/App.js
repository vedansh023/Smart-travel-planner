import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { TripsProvider } from './context/TripsContext';
import ProtectedLayout from './components/layout/ProtectedLayout';
import AuthPage from './components/auth/AuthPage';
import Dashboard from './pages/Dashboard';
import TripDetail from './pages/TripDetail';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <TripsProvider>
          <Routes>
            <Route path="/auth" element={<AuthPage />} />
            <Route element={<ProtectedLayout />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/trips/:id" element={<TripDetail />} />
            </Route>
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </TripsProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
