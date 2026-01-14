import { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
} from '@mui/material';
import { Add, CloudUpload } from '@mui/icons-material';
import Layout from '../../components/Layout';
import api from '../../config/api';
import { QpSubmission, SubmissionStatus } from '../../types';
import { useSnackbar } from 'notistack';

export default function QpSubmissionsPage() {
  const [submissions, setSubmissions] = useState<QpSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [openDialog, setOpenDialog] = useState(false);
  const [formData, setFormData] = useState({
    course_code: '',
    course_name: '',
    semester: '',
    academic_year: '',
  });
  const [file, setFile] = useState<File | null>(null);
  const { enqueueSnackbar } = useSnackbar();

  useEffect(() => {
    fetchSubmissions();
  }, []);

  const fetchSubmissions = async () => {
    try {
      const response = await api.get('/qp/submissions');
      setSubmissions(response.data.data);
    } catch (error) {
      enqueueSnackbar('Failed to load submissions', { variant: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!file) {
      enqueueSnackbar('Please select a file', { variant: 'error' });
      return;
    }

    const data = new FormData();
    data.append('file', file);
    data.append('course_code', formData.course_code);
    data.append('course_name', formData.course_name);
    data.append('semester', formData.semester);
    data.append('academic_year', formData.academic_year);

    try {
      await api.post('/qp/submissions', data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      enqueueSnackbar('Submission created successfully', { variant: 'success' });
      setOpenDialog(false);
      fetchSubmissions();
      resetForm();
    } catch (error: any) {
      enqueueSnackbar(error.response?.data?.message || 'Submission failed', {
        variant: 'error',
      });
    }
  };

  const handleSubmitForReview = async (id: number) => {
    try {
      await api.post(`/qp/submissions/${id}/submit`);
      enqueueSnackbar('Submitted for review', { variant: 'success' });
      fetchSubmissions();
    } catch (error) {
      enqueueSnackbar('Submit failed', { variant: 'error' });
    }
  };

  const resetForm = () => {
    setFormData({
      course_code: '',
      course_name: '',
      semester: '',
      academic_year: '',
    });
    setFile(null);
  };

  const getStatusColor = (status: SubmissionStatus) => {
    const colors: Record<SubmissionStatus, any> = {
      [SubmissionStatus.DRAFT]: 'default',
      [SubmissionStatus.SUBMITTED]: 'info',
      [SubmissionStatus.COORDINATOR_REVIEW]: 'warning',
      [SubmissionStatus.COORDINATOR_APPROVED]: 'success',
      [SubmissionStatus.COORDINATOR_REJECTED]: 'error',
      [SubmissionStatus.DEAN_REVIEW]: 'warning',
      [SubmissionStatus.DEAN_ENDORSED]: 'success',
      [SubmissionStatus.DEAN_REJECTED]: 'error',
      [SubmissionStatus.COMPLETED]: 'success',
    };
    return colors[status];
  };

  return (
    <Layout>
      <Box>
        <Box
          display="flex"
          justifyContent="space-between"
          alignItems="center"
          mb={3}
        >
          <Typography variant="h4" fontWeight="bold">
            QP Submissions
          </Typography>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => setOpenDialog(true)}
          >
            New Submission
          </Button>
        </Box>

        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Course Code</TableCell>
                <TableCell>Course Name</TableCell>
                <TableCell>Semester</TableCell>
                <TableCell>Academic Year</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Submitted</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {submissions.map((submission) => (
                <TableRow key={submission.id}>
                  <TableCell>{submission.course_code}</TableCell>
                  <TableCell>{submission.course_name}</TableCell>
                  <TableCell>{submission.semester}</TableCell>
                  <TableCell>{submission.academic_year}</TableCell>
                  <TableCell>
                    <Chip
                      label={submission.status.replace('_', ' ')}
                      color={getStatusColor(submission.status)}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    {submission.submitted_at
                      ? new Date(submission.submitted_at).toLocaleDateString()
                      : '-'}
                  </TableCell>
                  <TableCell>
                    {submission.status === SubmissionStatus.DRAFT && (
                      <Button
                        size="small"
                        variant="contained"
                        onClick={() => handleSubmitForReview(submission.id)}
                      >
                        Submit
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        {/* Create Submission Dialog */}
        <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
          <DialogTitle>New QP Submission</DialogTitle>
          <DialogContent>
            <TextField
              fullWidth
              label="Course Code"
              value={formData.course_code}
              onChange={(e) =>
                setFormData({ ...formData, course_code: e.target.value })
              }
              margin="normal"
            />
            <TextField
              fullWidth
              label="Course Name"
              value={formData.course_name}
              onChange={(e) =>
                setFormData({ ...formData, course_name: e.target.value })
              }
              margin="normal"
            />
            <TextField
              fullWidth
              label="Semester"
              value={formData.semester}
              onChange={(e) =>
                setFormData({ ...formData, semester: e.target.value })
              }
              margin="normal"
            />
            <TextField
              fullWidth
              label="Academic Year"
              value={formData.academic_year}
              onChange={(e) =>
                setFormData({ ...formData, academic_year: e.target.value })
              }
              margin="normal"
            />
            <Button
              fullWidth
              variant="outlined"
              component="label"
              startIcon={<CloudUpload />}
              sx={{ mt: 2 }}
            >
              {file ? file.name : 'Upload File'}
              <input
                type="file"
                hidden
                onChange={(e) => setFile(e.target.files?.[0] || null)}
              />
            </Button>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
            <Button onClick={handleSubmit} variant="contained">
              Create
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </Layout>
  );
}
