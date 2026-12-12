// client/src/App.jsx
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import UsersPage from './pages/UsersPage';
import RolesPage from './pages/RolesPage';
import DashboardPage from './pages/DashboardPage'; // We'll create this next
import PermissionsPage from './pages/PermissionsPage'; // We'll create this next
import OfficesPage from './pages/OfficesPage'; // We'll create this next
import TemplatesListPage from './pages/TemplatesListPage';
import TemplateBuilderPage from './pages/TemplateBuilderPage'; // We'll create this next
import LetterWriterPage from './pages/LetterWriterPage';
import LettersListPage from './pages/LettersListPage'; // (We will build this next)
import LetterViewPage from './pages/LetterViewPage';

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
          <Route path="users" element={
            <ProtectedRoute requiredPermission="user.read"><UsersPage /></ProtectedRoute>
          } />
          <Route path="offices" element={
            <ProtectedRoute requiredPermission="user.read"><OfficesPage /></ProtectedRoute>
          } />
          <Route path="templates" element={
            <ProtectedRoute requiredPermission="template.manage">
              <TemplatesListPage />
            </ProtectedRoute>
          } />
          <Route path="templates/new" element={
            <ProtectedRoute requiredPermission="template.manage"><TemplateBuilderPage /></ProtectedRoute>
          } />
          <Route path="templates/edit/:id" element={
            <ProtectedRoute requiredPermission="template.manage"><TemplateBuilderPage /></ProtectedRoute>
          } />
         <Route path="letters/write/:templateId" element={<LetterWriterPage />} />
        <Route path="letters" element={<LettersListPage />} />
        <Route path="letters/view/:id" element={<LetterViewPage />} />
                  
        </Route>
      </Routes>
    </BrowserRouter>
  );
}