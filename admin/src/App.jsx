import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { useAuth } from './context/authState';
import { ThemeProvider } from './context/ThemeContext';
import AdminLayout from './layouts/AdminLayout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import ManageDonations from './pages/ManageDonations';
import AddDonation from './pages/AddDonation';
import ManageDonors from './pages/ManageDonors';
import ManageNgos from './pages/ManageNgos';
import ManageVolunteers from './pages/ManageVolunteers';
import Pickup from './pages/Pickup';
import Distribution from './pages/Distribution';
import Reports from './pages/Reports';
import Messages from './pages/Messages';
import Profile from './pages/Profile';

function AdminRoutes() {
  const { account } = useAuth();

  if (!account) {
    return <Login />;
  }

  return (
    <Routes>
      <Route element={<AdminLayout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/donations" element={<ManageDonations />} />
        <Route path="/add" element={<AddDonation />} />
        <Route path="/donors" element={<ManageDonors />} />
        <Route path="/ngos" element={<ManageNgos />} />
        <Route path="/volunteers" element={<ManageVolunteers />} />
        <Route path="/pickup" element={<Pickup />} />
        <Route path="/distribution" element={<Distribution />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/messages" element={<Messages />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <AdminRoutes />
        </BrowserRouter>
        <Toaster position="top-right" toastOptions={{ duration: 4000 }} />
      </AuthProvider>
    </ThemeProvider>
  );
}
