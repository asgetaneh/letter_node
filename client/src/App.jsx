// client/src/App.jsx
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import UsersPage from './pages/UsersPage';
import RolesPage from './pages/RolesPage';
import DashboardPage from './pages/DashboardPage'; // We'll create this next
import PermissionsPage from './pages/PermissionsPage'; // We'll create this next

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />

        {/* Wrapper Route: Applies Layout to all children */}
        <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
          
          {/* Redirect root to dashboard */}
          <Route index element={<Navigate to="/dashboard" replace />} />
          
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="permissions" element={
            <ProtectedRoute requiredPermission="role.manage"><PermissionsPage /></ProtectedRoute>
          } />
          <Route path="roles" element={
            <ProtectedRoute requiredPermission="role.manage"><RolesPage /></ProtectedRoute>
          } />
          <Route path="users" element={
            <ProtectedRoute requiredPermission="user.read"><UsersPage /></ProtectedRoute>
          } />
          
          
        </Route>
      </Routes>
    </BrowserRouter>
  );
}