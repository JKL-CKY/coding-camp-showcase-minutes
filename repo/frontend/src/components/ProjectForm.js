import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Box,
  Typography,
  TextField,
  Button,
  MenuItem,
  Paper,
  Grid,
  CircularProgress,
  Alert,
} from '@mui/material';
import {
  Save as SaveIcon,
  ArrowBack as ArrowBackIcon,
  Upload as UploadIcon,
} from '@mui/icons-material';
import { projectsApi } from '../services/api';

const projectTypes = [
  { value: 'Scratch', label: 'Scratch 图形化编程' },
  { value: 'Python', label: 'Python 程序设计' },
  { value: '其他', label: '其他类型' },
];

function ProjectForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = !!id;

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    project_type: 'Scratch',
    student_names: '',
    group_name: '',
    parent_emails: '',
  });
  const [projectFile, setProjectFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (isEdit) {
      loadProject();
    }
  }, [id]);

  const loadProject = async () => {
    setLoading(true);
    try {
      const response = await projectsApi.get(id);
      setFormData(response.data);
    } catch (err) {
      setError('加载项目信息失败');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    setProjectFile(e.target.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    try {
      const data = new FormData();
      Object.keys(formData).forEach((key) => {
        data.append(key, formData[key]);
      });
      if (projectFile) {
        data.append('project_file', projectFile);
      }

      if (isEdit) {
        await projectsApi.update(id, data);
      } else {
        const response = await projectsApi.create(data);
        navigate(`/projects/${response.data.id}`);
        return;
      }
      navigate(`/projects/${id}`);
    } catch (err) {
      setError(err.response?.data?.error || '保存失败');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" mt={4}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Box display="flex" alignItems="center" mb={3}>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate(-1)}
          sx={{ mr: 2 }}
        >
          返回
        </Button>
        <Typography variant="h4" component="h1">
          {isEdit ? '编辑项目' : '创建新项目'}
        </Typography>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

      <Paper sx={{ p: 4 }}>
        <form onSubmit={handleSubmit}>
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                required
                name="title"
                label="项目名称"
                value={formData.title}
                onChange={handleChange}
                placeholder="给项目起一个响亮的名字"
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                required
                select
                name="project_type"
                label="项目类型"
                value={formData.project_type}
                onChange={handleChange}
              >
                {projectTypes.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                name="group_name"
                label="小组名称"
                value={formData.group_name}
                onChange={handleChange}
                placeholder="（可选）"
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                required
                name="student_names"
                label="学生姓名"
                value={formData.student_names}
                onChange={handleChange}
                placeholder="多个学生用逗号分隔"
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                name="parent_emails"
                label="家长邮箱"
                value={formData.parent_emails}
                onChange={handleChange}
                placeholder="多个邮箱用逗号分隔，用于发送项目报告"
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={4}
                name="description"
                label="项目描述"
                value={formData.description}
                onChange={handleChange}
                placeholder="介绍一下这个项目是做什么的..."
              />
            </Grid>

            <Grid item xs={12}>
              <Box
                sx={{
                  border: '2px dashed #ccc',
                  borderRadius: 2,
                  p: 3,
                  textAlign: 'center',
                  cursor: 'pointer',
                  '&:hover': { borderColor: 'primary.main' },
                }}
              >
                <input
                  accept=".sb3,.py,.scratch,.wav,.mp3,.m4a"
                  style={{ display: 'none' }}
                  id="project-file"
                  type="file"
                  onChange={handleFileChange}
                />
                <label htmlFor="project-file">
                  <UploadIcon sx={{ fontSize: 48, color: 'grey.400' }} />
                  <Typography variant="body1" sx={{ mt: 1 }}>
                    {projectFile ? projectFile.name : '点击上传项目文件（可选）'}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    支持 Scratch (.sb3)、Python (.py) 等格式
                  </Typography>
                </label>
              </Box>
            </Grid>

            <Grid item xs={12}>
              <Box display="flex" justifyContent="flex-end" gap={2}>
                <Button
                  variant="outlined"
                  onClick={() => navigate(-1)}
                  disabled={saving}
                >
                  取消
                </Button>
                <Button
                  type="submit"
                  variant="contained"
                  startIcon={<SaveIcon />}
                  disabled={saving || !formData.title || !formData.student_names}
                >
                  {saving ? <CircularProgress size={24} /> : '保存'}
                </Button>
              </Box>
            </Grid>
          </Grid>
        </form>
      </Paper>
    </Box>
  );
}

export default ProjectForm;
