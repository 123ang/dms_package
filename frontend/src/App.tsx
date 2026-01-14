import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, createTheme, CssBaseline } from '@mui/material';
import { SnackbarProvider } from 'notistack';
import { useAuth } from './hooks/useAuth';

// Pages
import LoginPage from './pages/auth/LoginPage';
import DashboardPage from './pages/portal/DashboardPage';
import ProfilePage from './pages/portal/ProfilePage';
import UsersPage from './pages/portal/UsersPage';

// DMS
import DmsPage from './pages/dms/DmsPage';

// QP
import QpSubmissionsPage from './pages/qp/QpSubmissionsPage';
import QpReviewPage from './pages/qp/QpReviewPage';

// ISO
import IsoDocumentsPage from './pages/iso/IsoDocumentsPage';

// Components
import { ProtectedRoute } from './components/ProtectedRoute';
import UnauthorizedPage from './pages/UnauthorizedPage';
import { UserRole } from './types';

const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
  },
});

function App() {
  useAuth(); // Initialize auth

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <SnackbarProvider maxSnack={3}>
        <BrowserRouter>
          <Routes>
            {/* Public Routes */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/unauthorized" element={<UnauthorizedPage />} />

            {/* Protected Routes - Portal */}
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <DashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <ProfilePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/users"
              element={
                <ProtectedRoute requiredRoles={[UserRole.SUPER_ADMIN]}>
                  <UsersPage />
                </ProtectedRoute>
              }
            />

            {/* DMS Module */}
            <Route
              path="/dms/*"
              element={
                <ProtectedRoute
                  requiredRoles={[
                    UserRole.SUPER_ADMIN,
                    UserRole.DMS_ADMIN,
                    UserRole.DMS_USER,
                  ]}
                >
                  <DmsPage />
                </ProtectedRoute>
              }
            />

            {/* QP Module */}
            <Route
              path="/qp/submissions"
              element={
                <ProtectedRoute
                  requiredRoles={[
                    UserRole.SUPER_ADMIN,
                    UserRole.QP_ADMIN,
                    UserRole.LECTURER,
                    UserRole.COORDINATOR,
                    UserRole.DEPUTY_DEAN,
                  ]}
                >
                  <QpSubmissionsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/qp/review"
              element={
                <ProtectedRoute
                  requiredRoles={[
                    UserRole.SUPER_ADMIN,
                    UserRole.QP_ADMIN,
                    UserRole.COORDINATOR,
                    UserRole.DEPUTY_DEAN,
                  ]}
                >
                  <QpReviewPage />
                </ProtectedRoute>
              }
            />

            {/* ISO Module */}
            <Route
              path="/iso/*"
              element={
                <ProtectedRoute
                  requiredRoles={[
                    UserRole.SUPER_ADMIN,
                    UserRole.ISO_ADMIN,
                    UserRole.ISO_USER,
                  ]}
                >
                  <IsoDocumentsPage />
                </ProtectedRoute>
              }
            />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </SnackbarProvider>
    </ThemeProvider>
  );
}

export default App;
