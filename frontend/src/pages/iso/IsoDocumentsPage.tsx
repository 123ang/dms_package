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
  MenuItem,
  IconButton,
} from '@mui/material';
import { Add, CloudUpload, Download, Visibility } from '@mui/icons-material';
import Layout from '../../components/Layout';
import api from '../../config/api';
import { IsoDocument, IsoDocumentSet, IsoDocumentVersion, DocumentStatus } from '../../types';
import { useSnackbar } from 'notistack';

export default function IsoDocumentsPage() {
  const [documents, setDocuments] = useState<IsoDocument[]>([]);
  const [documentSets, setDocumentSets] = useState<IsoDocumentSet[]>([]);
  const [selectedDocument, setSelectedDocument] = useState<IsoDocument | null>(null);
  const [versions, setVersions] = useState<IsoDocumentVersion[]>([]);
  const [openCreateDialog, setOpenCreateDialog] = useState(false);
  const [openVersionDialog, setOpenVersionDialog] = useState(false);
  const [openUploadDialog, setOpenUploadDialog] = useState(false);
  const [formData, setFormData] = useState({
    document_set_id: '',
    title: '',
    document_number: '',
  });
  const [file, setFile] = useState<File | null>(null);
  const [changeDescription, setChangeDescription] = useState('');
  const { enqueueSnackbar } = useSnackbar();

  useEffect(() => {
    fetchDocuments();
    fetchDocumentSets();
  }, []);

  const fetchDocuments = async () => {
    try {
      const response = await api.get('/iso/documents');
      setDocuments(response.data.data);
    } catch (error) {
      enqueueSnackbar('Failed to load documents', { variant: 'error' });
    }
  };

  const fetchDocumentSets = async () => {
    try {
      const response = await api.get('/iso/document-sets');
      setDocumentSets(response.data.data);
    } catch (error) {
      enqueueSnackbar('Failed to load document sets', { variant: 'error' });
    }
  };

  const handleCreateDocument = async () => {
    try {
      await api.post('/iso/documents', formData);
      enqueueSnackbar('Document created successfully', { variant: 'success' });
      setOpenCreateDialog(false);
      fetchDocuments();
      resetForm();
    } catch (error: any) {
      enqueueSnackbar(error.response?.data?.message || 'Create failed', {
        variant: 'error',
      });
    }
  };

  const handleUploadVersion = async () => {
    if (!file || !selectedDocument) return;

    const data = new FormData();
    data.append('file', file);
    data.append('change_description', changeDescription);

    try {
      await api.post(`/iso/documents/${selectedDocument.id}/versions`, data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      enqueueSnackbar('Version uploaded successfully', { variant: 'success' });
      setOpenUploadDialog(false);
      fetchDocuments();
      setFile(null);
      setChangeDescription('');
    } catch (error: any) {
      enqueueSnackbar(error.response?.data?.message || 'Upload failed', {
        variant: 'error',
      });
    }
  };

  const handleViewVersions = async (document: IsoDocument) => {
    setSelectedDocument(document);
    try {
      const response = await api.get(`/iso/documents/${document.id}/versions`);
      setVersions(response.data.data);
      setOpenVersionDialog(true);
    } catch (error) {
      enqueueSnackbar('Failed to load versions', { variant: 'error' });
    }
  };

  const handleDownloadVersion = async (documentId: number, versionId: number) => {
    try {
      const response = await api.get(
        `/iso/documents/${documentId}/versions/${versionId}/download`,
        { responseType: 'blob' }
      );
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'document.pdf');
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      enqueueSnackbar('Download failed', { variant: 'error' });
    }
  };

  const resetForm = () => {
    setFormData({
      document_set_id: '',
      title: '',
      document_number: '',
    });
  };

  const getStatusColor = (status: DocumentStatus) => {
    const colors: Record<DocumentStatus, any> = {
      [DocumentStatus.DRAFT]: 'default',
      [DocumentStatus.ACTIVE]: 'success',
      [DocumentStatus.OBSOLETE]: 'error',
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
            ISO Documents
          </Typography>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => setOpenCreateDialog(true)}
          >
            New Document
          </Button>
        </Box>

        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Document Number</TableCell>
                <TableCell>Title</TableCell>
                <TableCell>Document Set</TableCell>
                <TableCell>Version</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {documents.map((doc) => (
                <TableRow key={doc.id}>
                  <TableCell>{doc.document_number}</TableCell>
                  <TableCell>{doc.title}</TableCell>
                  <TableCell>{doc.document_set_name}</TableCell>
                  <TableCell>v{doc.current_version}</TableCell>
                  <TableCell>
                    <Chip
                      label={doc.status}
                      color={getStatusColor(doc.status)}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <Box display="flex" gap={1}>
                      <IconButton
                        size="small"
                        onClick={() => handleViewVersions(doc)}
                      >
                        <Visibility fontSize="small" />
                      </IconButton>
                      <Button
                        size="small"
                        variant="outlined"
                        startIcon={<CloudUpload />}
                        onClick={() => {
                          setSelectedDocument(doc);
                          setOpenUploadDialog(true);
                        }}
                      >
                        Upload Version
                      </Button>
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        {/* Create Document Dialog */}
        <Dialog open={openCreateDialog} onClose={() => setOpenCreateDialog(false)} maxWidth="sm" fullWidth>
          <DialogTitle>New ISO Document</DialogTitle>
          <DialogContent>
            <TextField
              select
              fullWidth
              label="Document Set"
              value={formData.document_set_id}
              onChange={(e) =>
                setFormData({ ...formData, document_set_id: e.target.value })
              }
              margin="normal"
            >
              {documentSets.map((set) => (
                <MenuItem key={set.id} value={set.id}>
                  {set.code} - {set.name}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              fullWidth
              label="Title"
              value={formData.title}
              onChange={(e) =>
                setFormData({ ...formData, title: e.target.value })
              }
              margin="normal"
            />
            <TextField
              fullWidth
              label="Document Number"
              value={formData.document_number}
              onChange={(e) =>
                setFormData({ ...formData, document_number: e.target.value })
              }
              margin="normal"
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenCreateDialog(false)}>Cancel</Button>
            <Button onClick={handleCreateDocument} variant="contained">
              Create
            </Button>
          </DialogActions>
        </Dialog>

        {/* Upload Version Dialog */}
        <Dialog open={openUploadDialog} onClose={() => setOpenUploadDialog(false)} maxWidth="sm" fullWidth>
          <DialogTitle>Upload New Version</DialogTitle>
          <DialogContent>
            <Typography variant="body2" color="text.secondary" mb={2}>
              Document: {selectedDocument?.document_number} -{' '}
              {selectedDocument?.title}
            </Typography>
            <TextField
              fullWidth
              label="Change Description"
              multiline
              rows={3}
              value={changeDescription}
              onChange={(e) => setChangeDescription(e.target.value)}
              margin="normal"
            />
            <Button
              fullWidth
              variant="outlined"
              component="label"
              startIcon={<CloudUpload />}
              sx={{ mt: 2 }}
            >
              {file ? file.name : 'Select File'}
              <input
                type="file"
                hidden
                onChange={(e) => setFile(e.target.files?.[0] || null)}
              />
            </Button>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenUploadDialog(false)}>Cancel</Button>
            <Button onClick={handleUploadVersion} variant="contained">
              Upload
            </Button>
          </DialogActions>
        </Dialog>

        {/* Versions Dialog */}
        <Dialog open={openVersionDialog} onClose={() => setOpenVersionDialog(false)} maxWidth="md" fullWidth>
          <DialogTitle>Document Versions</DialogTitle>
          <DialogContent>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Version</TableCell>
                    <TableCell>Filename</TableCell>
                    <TableCell>Change Description</TableCell>
                    <TableCell>Uploaded By</TableCell>
                    <TableCell>Uploaded At</TableCell>
                    <TableCell>Action</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {versions.map((version) => (
                    <TableRow key={version.id}>
                      <TableCell>v{version.version_number}</TableCell>
                      <TableCell>{version.original_filename}</TableCell>
                      <TableCell>{version.change_description || '-'}</TableCell>
                      <TableCell>{version.uploaded_by_name}</TableCell>
                      <TableCell>
                        {new Date(version.uploaded_at).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        <IconButton
                          size="small"
                          onClick={() =>
                            handleDownloadVersion(
                              selectedDocument!.id,
                              version.id
                            )
                          }
                        >
                          <Download fontSize="small" />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenVersionDialog(false)}>Close</Button>
          </DialogActions>
        </Dialog>
      </Box>
    </Layout>
  );
}
