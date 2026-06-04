# 青少年编程夏令营 - 项目展示会创意纪要系统

## 项目概述

这是一个面向青少年编程夏令营项目展示会的全栈应用，集成了音频处理、AI智能点评和邮件通知功能。

## 功能特性

### 前端功能
- 📋 项目列表展示（Scratch/Python作品展示
- 📝 项目创建和编辑
- 🎤 展示录音上传
- 💬 导师实时点评
- 📊 AI生成的项目摘要和鼓励评语
- 📧 邮件发送给家长

### 后端功能
- 🔊 **pyannote.audio** - 说话人识别（区分各项目组发言人）
- 📝 **Whisper** - 语音转写技术点评和改进建议
- 🤖 **OpenAI GPT** - 智能生成温暖鼓励的评语
- 📧 **SMTP** - 邮件发送给家长

## 技术栈

### 后端
- Python 3.9+
- Flask 3.0
- SQLAlchemy
- pyannote.audio 3.1
- OpenAI Whisper
- OpenAI API

### 前端
- React 18
- React Router 6
- Material-UI 5
- Axios

## 快速开始

### 1. 环境配置

```bash
# 复制环境变量文件
cp .env.example .env

# 编辑 .env 文件，填入以下信息：
# - PYANNOTE_AUTH_TOKEN (从 Hugging Face 获取
# - OPENAI_API_KEY (从 OpenAI 获取)
# - SMTP 邮件服务器配置
```

### 2. 安装后端依赖

```bash
pip install -r requirements.txt
```

### 3. 启动后端服务

```bash
python app.py
```

后端服务将在 http://localhost:5000 启动

### 4. 安装前端依赖

```bash
cd frontend
npm install
```

### 5. 启动前端开发服务器

```bash
npm start
```

前端服务将在 http://localhost:3000 启动

## 使用流程

1. **创建项目**：上传学生的 Scratch 或 Python 项目
2. **上传录音**：项目展示会后上传展示录音
3. **处理音频**：系统自动识别说话人并转写文字
4. **导师点评**：导师可以添加文字点评
5. **AI生成**：一键生成技术点评、项目摘要和温暖评语
6. **发送邮件**：将精彩回顾发送给家长

## API 接口

### 项目管理
- `GET /api/projects` - 获取项目列表
- `POST /api/projects` - 创建项目
- `GET /api/projects/:id` - 获取项目详情
- `PUT /api/projects/:id` - 更新项目
- `DELETE /api/projects/:id` - 删除项目

### 展示记录
- `POST /api/projects/:id/presentations` - 上传展示录音
- `POST /api/presentations/:id/process` - 处理音频（说话人识别+转写）
- `POST /api/presentations/:id/generate-feedback` - 生成AI反馈
- `POST /api/presentations/:id/comments` - 添加导师点评
- `POST /api/presentations/:id/send-email` - 发送邮件

## 目录结构

```
auto118/
├── app.py                    # 主应用入口
├── requirements.txt          # Python依赖
├── .env.example            # 环境变量示例
├── backend/
│   ├── models.py           # 数据库模型
│   ├── config.py         # 配置文件
│   ├── audio_processor.py    # 音频处理模块
│   ├── ai_feedback_generator.py  # AI反馈生成
│   └── email_sender.py     # 邮件发送
├── frontend/
│   ├── package.json
│   ├── public/
│   └── src/
│       ├── App.js
│       ├── index.js
│       ├── services/
│       │   └── api.js
│       └── components/
│           ├── ProjectsList.js
│           ├── ProjectForm.js
│           ├── ProjectDetail.js
│           └── PresentationDetail.js
└── uploads/              # 上传文件目录
```

## 获取 API Keys

### pyannote.audio
1. 访问 https://huggingface.co/pyannote/speaker-diarization-3.1
2. 接受用户协议
3. 在 https://huggingface.co/settings/tokens 获取访问令牌

### OpenAI API
1. 访问 https://platform.openai.com/api-keys
2. 创建新的 API Key

## 注意事项

- 首次运行会自动创建 SQLite 数据库
- 上传的文件保存在 uploads 目录中
- 确保有足够的磁盘空间存储音频文件
- 建议使用 GPU 加速音频处理
