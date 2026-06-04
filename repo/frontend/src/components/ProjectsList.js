import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Grid,
  Card,
  CardContent,
  CardActions,
  Typography,
  Button,
  Chip,
  Box,
  CircularProgress,
  Alert,
} from '@mui/material';
import {
  Code as CodeIcon,
  Extension as ExtensionIcon,
  Visibility as VisibilityIcon,
  Edit as EditIcon,
} from '@mui/icons-material';
import { projectsApi } from '../services/api';

const projectTypeColors = {
  Scratch: '#4caf50',
  Python: '#2196f3',
  其他: '#ff9800',
};

function ProjectsList() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    try {
      const response = await projectsApi.getAll();
      setProjects(response.data);
    } catch (err) {
      setError('加载项目列表失败');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" mt={4}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return <Alert severity="error">{error}</Alert>;
  }

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" component="h1">
          项目展示会
        </Typography>
        <Button
          variant="contained"
          component={Link}
          to="/projects/new"
          startIcon={<CodeIcon />}
        >
          创建新项目
        </Button>
      </Box>

      {projects.length === 0 ? (
        <Box textAlign="center" py={8}>
          <ExtensionIcon sx={{ fontSize: 64, color: 'grey.300', mb: 2 }} />
          <Typography variant="h6" color="text.secondary">
            还没有项目，快来创建第一个吧！
          </Typography>
        </Box>
      ) : (
        <Grid container spacing={3}>
          {projects.map((project) => (
            <Grid item xs={12} sm={6} md={4} key={project.id}>
              <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                <CardContent sx={{ flexGrow: 1 }}>
                  <Box display="flex" justifyContent="space-between" alignItems="start" mb={2}>
                    <Typography variant="h6" component="h2" gutterBottom>
                      {project.title}
                    </Typography>
                    <Chip
                      label={project.project_type}
                      size="small"
                      sx={{
                        bgcolor: projectTypeColors[project.project_type] || projectTypeColors['其他'],
                        color: 'white',
                      }}
                    />
                  </Box>
                  <Typography color="text.secondary" variant="body2" sx={{ mb: 2 }}>
                    {project.description || '暂无描述'}
                  </Typography>
                  <Box mb={1}>
                    <Typography variant="body2" color="text.secondary">
                      <strong>作者：</strong>{project.student_names}
                    </Typography>
                  </Box>
                  {project.group_name && (
                    <Typography variant="body2" color="text.secondary">
                      <strong>小组：</strong>{project.group_name}
                    </Typography>
                  )}
                  {project.presentations_count > 0 && (
                    <Box mt={2}>
                      <Chip
                        label={`${project.presentations_count} 次展示记录`}
                        size="small"
                        color="primary"
                        variant="outlined"
                      />
                    </Box>
                  )}
                </CardContent>
                <CardActions>
                  <Button
                    size="small"
                    component={Link}
                    to={`/projects/${project.id}`}
                    startIcon={<VisibilityIcon />}
                  >
                    查看详情
                  </Button>
                  <Button
                    size="small"
                    component={Link}
                    to={`/projects/${project.id}/edit`}
                    startIcon={<EditIcon />}
                  >
                    编辑
                  </Button>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );
}

export default ProjectsList;
