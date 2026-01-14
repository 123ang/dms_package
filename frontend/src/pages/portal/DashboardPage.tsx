import {
  Box,
  Card,
  CardContent,
  Grid,
  Typography,
  Paper,
} from '@mui/material';
import { Folder, Assignment, Description, People } from '@mui/icons-material';
import Layout from '../../components/Layout';
import { useAuthStore } from '../../store/authStore';
import { UserRole } from '../../types';

export default function DashboardPage() {
  const { user } = useAuthStore();

  const modules = [
    {
      title: 'DMS',
      description: 'Document Storage & Sharing',
      icon: <Folder sx={{ fontSize: 48 }} />,
      color: '#1976d2',
      roles: [UserRole.SUPER_ADMIN, UserRole.DMS_ADMIN, UserRole.DMS_USER],
      path: '/dms',
    },
    {
      title: 'QP Workflow',
      description: 'Academic Document Submission',
      icon: <Assignment sx={{ fontSize: 48 }} />,
      color: '#2e7d32',
      roles: [
        UserRole.SUPER_ADMIN,
        UserRole.QP_ADMIN,
        UserRole.LECTURER,
        UserRole.COORDINATOR,
        UserRole.DEPUTY_DEAN,
      ],
      path: '/qp/submissions',
    },
    {
      title: 'ISO Documents',
      description: 'Quality Management Documents',
      icon: <Description sx={{ fontSize: 48 }} />,
      color: '#ed6c02',
      roles: [UserRole.SUPER_ADMIN, UserRole.ISO_ADMIN, UserRole.ISO_USER],
      path: '/iso',
    },
    {
      title: 'User Management',
      description: 'Manage Users & Roles',
      icon: <People sx={{ fontSize: 48 }} />,
      color: '#9c27b0',
      roles: [UserRole.SUPER_ADMIN],
      path: '/users',
    },
  ];

  const accessibleModules = modules.filter((module) =>
    user?.roles.some((role) => module.roles.includes(role))
  );

  return (
    <Layout>
      <Box>
        <Typography variant="h4" gutterBottom fontWeight="bold">
          Welcome, {user?.full_name}
        </Typography>
        <Typography variant="body1" color="text.secondary" mb={4}>
          Select a module to get started
        </Typography>

        <Grid container spacing={3}>
          {accessibleModules.map((module) => (
            <Grid item xs={12} sm={6} md={4} key={module.title}>
              <Card
                sx={{
                  cursor: 'pointer',
                  transition: 'transform 0.2s, box-shadow 0.2s',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: 4,
                  },
                }}
                onClick={() => (window.location.href = module.path)}
              >
                <CardContent>
                  <Box
                    display="flex"
                    flexDirection="column"
                    alignItems="center"
                    textAlign="center"
                  >
                    <Box color={module.color} mb={2}>
                      {module.icon}
                    </Box>
                    <Typography variant="h6" fontWeight="bold" gutterBottom>
                      {module.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {module.description}
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        <Paper sx={{ p: 3, mt: 4 }}>
          <Typography variant="h6" gutterBottom>
            Your Roles
          </Typography>
          <Box display="flex" gap={1} flexWrap="wrap">
            {user?.roles.map((role) => (
              <Paper
                key={role}
                sx={{
                  px: 2,
                  py: 0.5,
                  bgcolor: 'primary.light',
                  color: 'white',
                }}
              >
                <Typography variant="body2">{role.replace('_', ' ')}</Typography>
              </Paper>
            ))}
          </Box>
        </Paper>
      </Box>
    </Layout>
  );
}
