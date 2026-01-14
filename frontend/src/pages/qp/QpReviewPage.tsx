import { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  Tabs,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Chip,
} from '@mui/material';
import Layout from '../../components/Layout';
import api from '../../config/api';
import { QpSubmission } from '../../types';
import { useSnackbar } from 'notistack';
import { useAuthStore } from '../../store/authStore';
import { UserRole } from '../../types';

export default function QpReviewPage() {
  const [tabValue, setTabValue] = useState(0);
  const [submissions, setSubmissions] = useState<QpSubmission[]>([]);
  const [selectedSubmission, setSelectedSubmission] = useState<QpSubmission | null>(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [comments, setComments] = useState('');
  const [action, setAction] = useState<'APPROVE' | 'REJECT'>('APPROVE');
  const { user } = useAuthStore();
  const { enqueueSnackbar } = useSnackbar();

  const isCoordinator = user?.roles.includes(UserRole.COORDINATOR);
  const isDean = user?.roles.includes(UserRole.DEPUTY_DEAN);

  useEffect(() => {
    fetchSubmissions();
  }, [tabValue]);

  const fetchSubmissions = async () => {
    try {
      const endpoint =
        tabValue === 0 ? '/qp/review/coordinator' : '/qp/review/dean';
      const response = await api.get(endpoint);
      setSubmissions(response.data.data);
    } catch (error) {
      enqueueSnackbar('Failed to load submissions', { variant: 'error' });
    }
  };

  const handleReview = async () => {
    if (!selectedSubmission) return;

    try {
      const endpoint =
        tabValue === 0
          ? `/qp/review/coordinator/${selectedSubmission.id}`
          : `/qp/review/dean/${selectedSubmission.id}`;

      await api.post(endpoint, { action, comments });
      enqueueSnackbar(`Submission ${action.toLowerCase()}d`, {
        variant: 'success',
      });
      setOpenDialog(false);
      fetchSubmissions();
      setComments('');
    } catch (error) {
      enqueueSnackbar('Review failed', { variant: 'error' });
    }
  };

  const openReviewDialog = (submission: QpSubmission, reviewAction: 'APPROVE' | 'REJECT') => {
    setSelectedSubmission(submission);
    setAction(reviewAction);
    setOpenDialog(true);
  };

  return (
    <Layout>
      <Box>
        <Typography variant="h4" fontWeight="bold" mb={3}>
          Review Queue
        </Typography>

        <Paper>
          <Tabs
            value={tabValue}
            onChange={(_, newValue) => setTabValue(newValue)}
          >
            {isCoordinator && <Tab label="Coordinator Review" />}
            {isDean && <Tab label="Dean Review" />}
          </Tabs>

          <Box p={2}>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Course Code</TableCell>
                    <TableCell>Course Name</TableCell>
                    <TableCell>Lecturer</TableCell>
                    <TableCell>Department</TableCell>
                    <TableCell>Submitted</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {submissions.map((submission) => (
                    <TableRow key={submission.id}>
                      <TableCell>{submission.course_code}</TableCell>
                      <TableCell>{submission.course_name}</TableCell>
                      <TableCell>{submission.lecturer_name}</TableCell>
                      <TableCell>{submission.department_name || 'N/A'}</TableCell>
                      <TableCell>
                        {submission.submitted_at
                          ? new Date(submission.submitted_at).toLocaleDateString()
                          : '-'}
                      </TableCell>
                      <TableCell>
                        <Box display="flex" gap={1}>
                          <Button
                            size="small"
                            variant="contained"
                            color="success"
                            onClick={() => openReviewDialog(submission, 'APPROVE')}
                          >
                            Approve
                          </Button>
                          <Button
                            size="small"
                            variant="contained"
                            color="error"
                            onClick={() => openReviewDialog(submission, 'REJECT')}
                          >
                            Reject
                          </Button>
                        </Box>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>

            {submissions.length === 0 && (
              <Box textAlign="center" py={4}>
                <Typography variant="body1" color="text.secondary">
                  No submissions pending review
                </Typography>
              </Box>
            )}
          </Box>
        </Paper>

        {/* Review Dialog */}
        <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
          <DialogTitle>
            {action === 'APPROVE' ? 'Approve' : 'Reject'} Submission
          </DialogTitle>
          <DialogContent>
            <Typography variant="body2" color="text.secondary" mb={2}>
              Course: {selectedSubmission?.course_code} -{' '}
              {selectedSubmission?.course_name}
            </Typography>
            <TextField
              fullWidth
              label="Comments"
              multiline
              rows={4}
              value={comments}
              onChange={(e) => setComments(e.target.value)}
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
            <Button
              onClick={handleReview}
              variant="contained"
              color={action === 'APPROVE' ? 'success' : 'error'}
            >
              {action === 'APPROVE' ? 'Approve' : 'Reject'}
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </Layout>
  );
}
