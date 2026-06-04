import React, { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Button,
  Paper,
  Chip,
  Grid,
  Card,
  CardContent,
  CardActions,
  CircularProgress,
  Alert,
  Divider,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Mic as MicIcon,
  Visibility as VisibilityIcon,
  Download as DownloadIcon,
} from '@mui/icons-material';
import { projectsApi } from '../services/api';

const projectTypeColors = {
  Scratch: '#4caf50',
  Python: '#2196f3',
  其他: '#ff9800',
};

function ProjectDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [presentations, setPresentations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(false);
  const [audioFile, setAudioFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    loadData();
  }, [id]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [projectRes, presRes] = await Promise.all([
        projectsApi.get(id),
        projectsApi.getPresentations(id),
      ]);
      setProject(projectRes.data);
      setPresentations(presRes.data);
    } catch (err) {
      setError('加载项目信息失败');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      await projectsApi.delete(id);
      navigate('/');
    } catch (err) {
      setError('删除失败');
    }
    setDeleteConfirm(false);
  };

  const handleAudioUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    setError(null);
    try {
      const data = new FormData();
      data.append('audio_file', file);
      await projectsApi.addPresentation(id, data);
      await loadData();
    } catch (err) {
      setError(err.response?.data?.error || '上传失败');
    } finally {
      setUploading(false);
      setAudioFile(null);
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" mt={4}>
        <CircularProgress />
      </Box>
    );
  }

  if (error && !project) {
    return <Alert severity="error">{error}</Alert>;
  }

  return (
    <Box>
      <Box display="flex" alignItems="center" mb={3}>
        <Button
          startIcon={<ArrowBackIcon />}
          component={Link}
          to="/"
          sx={{ mr: 2 }}
        >
          返回列表
        </Button>
        <Box sx={{ flexGrow: 1 }}>
          <Typography variant="h4" component="h1">
            {project.title}
          </Typography>
        </Box>
        <Button
          component={Link}
          to={`/projects/${id}/edit`}
          startIcon={<EditIcon />}
          sx={{ mr: 1 }}
        >
          编辑
        </Button>
        <Button
          color="error"
          startIcon={<DeleteIcon />}
          onClick={() => setDeleteConfirm(true)}
        >
          删除
        </Button>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

      <Grid container spacing={3}>
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              项目信息
            </Typography>
            <Divider sx={{ mb: 2 }} />

            <Box mb={2}>
              <Chip
                label={project.project_type}
                sx={{
                  bgcolor: projectTypeColors[project.project_type] || projectTypeColors['其他'],
                  color: 'white',
                }}
              />
            </Box>

            <Box mb={2}>
              <Typography variant="body2" color="text.secondary">
                <strong>作者：</strong>{project.student_names}
              </Typography>
            </Box>

            {project.group_name && (
              <Box mb={2}>
                <Typography variant="body2" color="text.secondary">
                  <strong>小组：</strong>{project.group_name}
                </Typography>
              </Box>
            )}

            {project.parent_emails && (
              <Box mb={2}>
                <Typography variant="body2" color="text.secondary">
                  <strong>家长邮箱：</strong>{project.parent_emails}
                </Typography>
              </Box>
            )}

            {project.project_file_path && (
              <Box mt={2}>
                <Button
                  variant="outlined"
                  startIcon={<DownloadIcon />}
                  href={`/api/uploads/projects/${project.project_file_path.split('/').pop()}`}
                  fullWidth
                >
                  下载项目文件
                </Button>
              </Box>
            )}
          </Paper>

          <Paper sx={{ p: 3, mt: 3 }}>
            <Typography variant="h6" gutterBottom>
              上传展示录音
            </Typography>
            <Divider sx={{ mb: 2 }} />
            <input
              accept="audio/*"
              style={{ display: 'none' }}
              id="audio-upload"
              type="file"
              onChange={handleAudioUpload}
              disabled={uploading}
            />
            <label htmlFor="audio-upload">
              <Button
                variant="contained"
                component="span"
                startIcon={<MicIcon />}
                fullWidth
                disabled={uploading}
              >
                {uploading ? <CircularProgress size={24} /> : '上传展示录音'}
              </Button>
            </label>
            <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
              支持 wav、mp3、m4a 格式，系统将自动转写和分析
            </Typography>
          </Paper>
        </Grid>

        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3, mb: 3 }}>
            <Typography variant="h6" gutterBottom>
              项目描述
            </Typography>
            <Divider sx={{ mb: 2 }} />
            <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap' }}>
              {project.description || '暂无描述'}
            </Typography>
          </Paper>

          <Box>
            <Typography variant="h6" gutterBottom>
              展示记录 ({presentations.length})
            </Typography>
            {presentations.length === 0 ? (
              <Paper sx={{ p: 4, textAlign: 'center' }}>
                <MicIcon sx={{ fontSize: 48, color: 'grey.300', mb: 2 }} />
                <Typography color="text.secondary">
                  还没有展示记录，上传第一段录音开始吧！
                </Typography>
              </Paper>
            ) : (
              <Grid container spacing={2}>
                {presentations.map((pres, index) => (
                  <Grid item xs={12} key={pres.id}>
                    <Card>
                      <CardContent>
                        <Box display="flex" justifyContent="space-between" alignItems="start">
                          <Box>
                            <Typography variant="h6">
                              展示 #{presentations.length - index}
                            </Typography>
                            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                              {new Date(pres.created_at).toLocaleString('zh-CN')}
                            </Typography>
                            <Box display="flex" gap={1} flexWrap="wrap">
                              {pres.transcript && (
                                <Chip label="已转写" size="small" color="success" />
                              )}
                              {pres.warm_feedback && (
                                <Chip label="已生成评语" size="small" color="primary" />
                              )}
                              {pres.email_sent ? (
                                <Chip label="邮件已发送" size="small" color="secondary" />
                              ) : pres.warm_feedback ? (
                                <Chip label="待发送邮件" size="small" color="warning" />
                              ) : null}
                            </Box>
                          </Box>
                        </Box>
                      </CardContent>
                      <CardActions>
                        <Button
                          component={Link}
                          to={`/presentations/${pres.id}`}
                          startIcon={<VisibilityIcon />}
                        >
                          查看详情
                        </Button>
                      </CardActions>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            )}
          </Box>
        </Grid>
      </Grid>

      <Dialog open={deleteConfirm} onClose={() => setDeleteConfirm(false)}>
        <DialogTitle>确认删除</DialogTitle>
        <DialogContent>
          <DialogContentText>
            确定要删除项目 "{project.title}" 吗？此操作不可撤销，所有相关的展示记录也会被删除。
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteConfirm(false)}>取消</Button>
          <Button onClick={handleDelete} color="error">
            确认删除
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default ProjectDetail;
