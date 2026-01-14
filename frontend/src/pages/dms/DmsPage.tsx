import { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  Button,
  Grid,
  Card,
  CardContent,
  IconButton,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Breadcrumbs,
  Link,
  Menu,
  MenuItem,
} from '@mui/material';
import {
  CloudUpload,
  Folder,
  InsertDriveFile,
  MoreVert,
  Download,
  Delete,
  CreateNewFolder,
  Home,
} from '@mui/icons-material';
import Layout from '../../components/Layout';
import api from '../../config/api';
import { DmsFile, DmsFolder } from '../../types';
import { useSnackbar } from 'notistack';

export default function DmsPage() {
  const [files, setFiles] = useState<DmsFile[]>([]);
  const [folders, setFolders] = useState<DmsFolder[]>([]);
  const [currentFolder, setCurrentFolder] = useState<number | null>(null);
  const [breadcrumbs, setBreadcrumbs] = useState<DmsFolder[]>([]);
  const [loading, setLoading] = useState(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedFile, setSelectedFile] = useState<DmsFile | null>(null);
  const { enqueueSnackbar } = useSnackbar();

  useEffect(() => {
    fetchFilesAndFolders();
  }, [currentFolder]);

  const fetchFilesAndFolders = async () => {
    setLoading(true);
    try {
      const [filesRes, foldersRes] = await Promise.all([
        api.get('/dms/files', {
          params: { folder_id: currentFolder || 0 },
        }),
        api.get('/dms/folders', {
          params: { parent_folder_id: currentFolder || 0 },
        }),
      ]);

      setFiles(filesRes.data.data);
      setFolders(foldersRes.data.data);
    } catch (error) {
      enqueueSnackbar('Failed to load files', { variant: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);
    if (currentFolder) {
      formData.append('folder_id', currentFolder.toString());
    }

    try {
      await api.post('/dms/files/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      enqueueSnackbar('File uploaded successfully', { variant: 'success' });
      fetchFilesAndFolders();
    } catch (error: any) {
      enqueueSnackbar(error.response?.data?.message || 'Upload failed', {
        variant: 'error',
      });
    }
  };

  const handleDownload = async (file: DmsFile) => {
    try {
      const response = await api.get(`/dms/files/${file.id}/download`, {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', file.original_filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      enqueueSnackbar('Download failed', { variant: 'error' });
    }
  };

  const handleDelete = async (fileId: number) => {
    try {
      await api.delete(`/dms/files/${fileId}`);
      enqueueSnackbar('File moved to trash', { variant: 'success' });
      fetchFilesAndFolders();
      handleMenuClose();
    } catch (error) {
      enqueueSnackbar('Delete failed', { variant: 'error' });
    }
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, file: DmsFile) => {
    setAnchorEl(event.currentTarget);
    setSelectedFile(file);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedFile(null);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  };

  return (
    <Layout>
      <Box>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Typography variant="h4" fontWeight="bold">
            My Files
          </Typography>
          <Box display="flex" gap={2}>
            <Button variant="outlined" startIcon={<CreateNewFolder />}>
              New Folder
            </Button>
            <Button
              variant="contained"
              component="label"
              startIcon={<CloudUpload />}
            >
              Upload File
              <input type="file" hidden onChange={handleFileUpload} />
            </Button>
          </Box>
        </Box>

        <Paper sx={{ p: 2, mb: 3 }}>
          <Breadcrumbs>
            <Link
              component="button"
              variant="body1"
              onClick={() => setCurrentFolder(null)}
              sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}
            >
              <Home fontSize="small" />
              My Drive
            </Link>
            {breadcrumbs.map((folder) => (
              <Link
                key={folder.id}
                component="button"
                variant="body1"
                onClick={() => setCurrentFolder(folder.id)}
              >
                {folder.name}
              </Link>
            ))}
          </Breadcrumbs>
        </Paper>

        <Grid container spacing={2}>
          {/* Folders */}
          {folders.map((folder) => (
            <Grid item xs={12} sm={6} md={3} key={folder.id}>
              <Card
                sx={{
                  cursor: 'pointer',
                  '&:hover': { bgcolor: 'action.hover' },
                }}
                onClick={() => setCurrentFolder(folder.id)}
              >
                <CardContent>
                  <Box display="flex" alignItems="center" gap={2}>
                    <Folder color="primary" fontSize="large" />
                    <Typography variant="body1" fontWeight="medium">
                      {folder.name}
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}

          {/* Files */}
          {files.map((file) => (
            <Grid item xs={12} sm={6} md={3} key={file.id}>
              <Card>
                <CardContent>
                  <Box
                    display="flex"
                    justifyContent="space-between"
                    alignItems="flex-start"
                  >
                    <Box display="flex" alignItems="center" gap={2} flex={1}>
                      <InsertDriveFile color="action" fontSize="large" />
                      <Box overflow="hidden">
                        <Typography
                          variant="body2"
                          fontWeight="medium"
                          noWrap
                          title={file.original_filename}
                        >
                          {file.original_filename}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {formatFileSize(file.file_size)}
                        </Typography>
                      </Box>
                    </Box>
                    <IconButton
                      size="small"
                      onClick={(e) => handleMenuOpen(e, file)}
                    >
                      <MoreVert fontSize="small" />
                    </IconButton>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        {files.length === 0 && folders.length === 0 && !loading && (
          <Box textAlign="center" py={8}>
            <Typography variant="h6" color="text.secondary">
              This folder is empty
            </Typography>
            <Typography variant="body2" color="text.secondary" mt={1}>
              Upload files or create folders to get started
            </Typography>
          </Box>
        )}

        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleMenuClose}
        >
          <MenuItem
            onClick={() => {
              if (selectedFile) handleDownload(selectedFile);
            }}
          >
            <ListItemIcon>
              <Download fontSize="small" />
            </ListItemIcon>
            Download
          </MenuItem>
          <MenuItem
            onClick={() => {
              if (selectedFile) handleDelete(selectedFile.id);
            }}
          >
            <ListItemIcon>
              <Delete fontSize="small" />
            </ListItemIcon>
            Delete
          </MenuItem>
        </Menu>
      </Box>
    </Layout>
  );
}
