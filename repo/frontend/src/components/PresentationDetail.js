import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Box,
  Typography,
  Button,
  Paper,
  Chip,
  Grid,
  CircularProgress,
  Alert,
  Divider,
  TextField,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Avatar,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  PlayArrow as PlayArrowIcon,
  AutoAwesome as AutoAwesomeIcon,
  Email as EmailIcon,
  AddComment as AddCommentIcon,
  Person as PersonIcon,
  ExpandMore as ExpandMoreIcon,
  CheckCircle as CheckCircleIcon,
} from '@mui/icons-material';
import { presentationsApi } from '../services/api';

function PresentationDetail() {
  const { id } = useParams();
  const [presentation, setPresentation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [sendingEmail, setSendingEmail] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [mentorName, setMentorName] = useState('');
  const [comment, setComment] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);
  const [techFeedback, setTechFeedback] = useState('');

  useEffect(() => {
    loadPresentation();
  }, [id]);

  const loadPresentation = async () => {
    setLoading(true);
    try {
      const response = await presentationsApi.get(id);
      setPresentation(response.data);
      if (response.data.technical_feedback) {
        setTechFeedback(response.data.technical_feedback);
      }
    } catch (err) {
      setError('加载展示记录失败');
    } finally {
      setLoading(false);
    }
  };

  const handleProcess = async () => {
    setProcessing(true);
    setError(null);
    try {
      const response = await presentationsApi.process(id);
      setPresentation({ ...presentation, ...response.data });
      setSuccess('音频处理完成！');
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError(err.response?.data?.error || '处理失败');
    } finally {
      setProcessing(false);
    }
  };

  const handleGenerateFeedback = async () => {
    setGenerating(true);
    setError(null);
    try {
      const response = await presentationsApi.generateFeedback(id, {
        technical_feedback: techFeedback,
      });
      setPresentation({ ...presentation, ...response.data });
      setTechFeedback(response.data.technical_feedback || techFeedback);
      setSuccess('反馈生成完成！');
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError(err.response?.data?.error || '生成失败');
    } finally {
      setGenerating(false);
    }
  };

  const handleSendEmail = async () => {
    setSendingEmail(true);
    setError(null);
    try {
      await presentationsApi.sendEmail(id);
      setPresentation({ ...presentation, email_sent: true });
      setSuccess('邮件发送成功！');
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError(err.response?.data?.error || '发送失败');
    } finally {
      setSendingEmail(false);
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!mentorName.trim() || !comment.trim()) return;

    setSubmittingComment(true);
    setError(null);
    try {
      await presentationsApi.addComment(id, {
        mentor_name: mentorName,
        comment,
      });
      setMentorName('');
      setComment('');
      loadPresentation();
    } catch (err) {
      setError('添加点评失败');
    } finally {
      setSubmittingComment(false);
    }
  };

  const getSpeakerColor = (speaker) => {
    const colors = ['#e3f2fd', '#f3e5f5', '#fff3e0', '#e8f5e9', '#ffebee', '#fce4ec'];
    const idx = speaker.replace(/\D/g, '') % colors.length;
    return colors[idx] || colors[0];
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" mt={4}>
        <CircularProgress />
      </Box>
    );
  }

  if (error && !presentation) {
    return <Alert severity="error">{error}</Alert>;
  }

  return (
    <Box>
      <Box display="flex" alignItems="center" mb={3}>
        <Button
          startIcon={<ArrowBackIcon />}
          component={Link}
          to={`/projects/${presentation.project_id}`}
          sx={{ mr: 2 }}
        >
          返回项目
        </Button>
        <Typography variant="h4" component="h1">
          展示记录详情
        </Typography>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}
      {success && <Alert severity="success" sx={{ mb: 3 }}>{success}</Alert>}

      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3, mb: 3 }}>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
              <Typography variant="h6">操作面板</Typography>
              <Box display="flex" gap={1}>
                {!presentation.transcript && (
                  <Button
                    variant="contained"
                    startIcon={processing ? <CircularProgress size={20} color="inherit" /> : <PlayArrowIcon />}
                    onClick={handleProcess}
                    disabled={processing}
                  >
                    {processing ? '处理中...' : '处理音频'}
                  </Button>
                )}
                {presentation.transcript && (
                  <Button
                    variant="contained"
                    color="secondary"
                    startIcon={generating ? <CircularProgress size={20} color="inherit" /> : <AutoAwesomeIcon />}
                    onClick={handleGenerateFeedback}
                    disabled={generating}
                  >
                    {generating ? '生成中...' : 'AI生成评语'}
                  </Button>
                )}
                {presentation.warm_feedback && !presentation.email_sent && (
                  <Button
                    variant="contained"
                    color="success"
                    startIcon={sendingEmail ? <CircularProgress size={20} color="inherit" /> : <EmailIcon />}
                    onClick={handleSendEmail}
                    disabled={sendingEmail}
                  >
                    {sendingEmail ? '发送中...' : '发送给家长'}
                  </Button>
                )}
                {presentation.email_sent && (
                  <Chip
                    icon={<CheckCircleIcon />}
                    label="邮件已发送"
                    color="success"
                  />
                )}
              </Box>
            </Box>
            <Typography variant="body2" color="text.secondary">
              时间：{new Date(presentation.created_at).toLocaleString('zh-CN')}
            </Typography>
          </Paper>

          {presentation.transcript && (
            <Paper sx={{ p: 3, mb: 3 }}>
              <Typography variant="h6" gutterBottom>
                文字记录
              </Typography>
              <Divider sx={{ mb: 2 }} />
              <Box sx={{ maxHeight: 400, overflowY: 'auto' }}>
                {presentation.transcript.split('\n').map((line, idx) => {
                  const match = line.match(/\[(.+?)\]\s*(.+)/);
                  if (match) {
                    return (
                      <Box
                        key={idx}
                        sx={{
                          p: 2,
                          mb: 1,
                          borderRadius: 1,
                          bgcolor: getSpeakerColor(match[1]),
                        }}
                      >
                        <Typography variant="subtitle2" color="primary">
                          {match[1]}
                        </Typography>
                        <Typography variant="body2">{match[2]}</Typography>
                      </Box>
                    );
                  }
                  return (
                    <Typography key={idx} variant="body2" sx={{ mb: 1 }}>
                      {line}
                    </Typography>
                  );
                })}
              </Box>
            </Paper>
          )}

          {presentation.technical_feedback && (
            <Paper sx={{ p: 3, mb: 3 }}>
              <Typography variant="h6" gutterBottom>
                技术点评
              </Typography>
              <Divider sx={{ mb: 2 }} />
              <TextField
                fullWidth
                multiline
                rows={6}
                value={techFeedback}
                onChange={(e) => setTechFeedback(e.target.value)}
                sx={{ mb: 2 }}
              />
              <Box sx={{ whiteSpace: 'pre-wrap' }}>
                <Typography variant="body2" color="text.secondary">
                  {presentation.improvement_suggestions}
                </Typography>
              </Box>
            </Paper>
          )}

          {presentation.ai_summary && (
            <Paper sx={{ p: 3, mb: 3 }}>
              <Typography variant="h6" gutterBottom>
                项目摘要
              </Typography>
              <Divider sx={{ mb: 2 }} />
              <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap' }}>
                {presentation.ai_summary}
              </Typography>
            </Paper>
          )}

          {presentation.warm_feedback && (
            <Paper sx={{ p: 3, mb: 3, bgcolor: '#fff8e1' }}>
              <Typography variant="h6" gutterBottom color="secondary">
                💝 给家长的温暖评语
              </Typography>
              <Divider sx={{ mb: 2 }} />
              <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap', lineHeight: 1.8 }}>
                {presentation.warm_feedback}
              </Typography>
            </Paper>
          )}

          <Accordion sx={{ mb: 3 }}>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography>导师点评 ({presentation.comments?.length || 0})</Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Box component="form" onSubmit={handleAddComment} sx={{ mb: 3 }}>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={4}>
                    <TextField
                      fullWidth
                      label="导师姓名"
                      value={mentorName}
                      onChange={(e) => setMentorName(e.target.value)}
                      required
                    />
                  </Grid>
                  <Grid item xs={12} sm={8}>
                    <TextField
                      fullWidth
                      label="点评内容"
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      required
                    />
                  </Grid>
                </Grid>
                <Box display="flex" justifyContent="flex-end" mt={2}>
                  <Button
                    type="submit"
                    variant="outlined"
                    startIcon={<AddCommentIcon />}
                    disabled={submittingComment || !mentorName || !comment}
                  >
                    {submittingComment ? <CircularProgress size={20} /> : '添加点评'}
                  </Button>
                </Box>
              </Box>

              {presentation.comments?.length > 0 ? (
                <List>
                  {presentation.comments.map((c) => (
                    <ListItem key={c.id} alignItems="flex-start">
                      <ListItemAvatar>
                        <Avatar>
                          <PersonIcon />
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={c.mentor_name}
                        secondary={
                          <>
                            <Typography variant="body2" sx={{ color: 'text.primary' }}>
                              {c.comment}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {new Date(c.created_at).toLocaleString('zh-CN')}
                            </Typography>
                          </>
                        }
                      />
                    </ListItem>
                  ))}
                </List>
              ) : (
                <Typography color="text.secondary" textAlign="center">
                  暂无点评
                </Typography>
              )}
            </AccordionDetails>
          </Accordion>
        </Grid>

        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, position: 'sticky', top: 80 }}>
            <Typography variant="h6" gutterBottom>
              状态
            </Typography>
            <Divider sx={{ mb: 2 }} />
            <Box display="flex" flexDirection="column" gap={1}>
              <Chip
                label={presentation.transcript ? '音频已转写' : '待转写'}
                color={presentation.transcript ? 'success' : 'default'}
                icon={presentation.transcript ? <CheckCircleIcon /> : undefined}
              />
              <Chip
                label={presentation.warm_feedback ? '评语已生成' : '待生成'}
                color={presentation.warm_feedback ? 'primary' : 'default'}
                icon={presentation.warm_feedback ? <CheckCircleIcon /> : undefined}
              />
              <Chip
                label={presentation.email_sent ? '邮件已发送' : '待发送'}
                color={presentation.email_sent ? 'secondary' : 'default'}
                icon={presentation.email_sent ? <CheckCircleIcon /> : undefined}
              />
            </Box>

            {presentation.speaker_segments?.length > 0 && (
              <Box mt={3}>
                <Typography variant="subtitle1" gutterBottom>
                  说话人分布
                </Typography>
                <Box display="flex" flexWrap="wrap" gap={1}>
                  {[...new Set(presentation.speaker_segments.map(s => s.speaker))].map((speaker) => (
                    <Chip
                      key={speaker}
                      label={speaker}
                      sx={{ bgcolor: getSpeakerColor(speaker) }}
                    />
                  ))}
                </Box>
              </Box>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}

export default PresentationDetail;
