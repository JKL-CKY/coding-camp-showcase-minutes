import os
import uuid
from datetime import datetime
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from werkzeug.utils import secure_filename
from backend.config import Config
from backend.models import db, Project, Presentation, MentorComment
from backend.audio_processor import AudioProcessor
from backend.ai_feedback_generator import AIFeedbackGenerator
from backend.email_sender import EmailSender

app = Flask(__name__)
app.config.from_object(Config)
Config.init_app(app)
CORS(app)
db.init_app(app)

with app.app_context():
    db.create_all()

audio_processor = AudioProcessor(Config.PYANNOTE_AUTH_TOKEN) if Config.PYANNOTE_AUTH_TOKEN else None
ai_feedback = AIFeedbackGenerator(Config.OPENAI_API_KEY) if Config.OPENAI_API_KEY else None
email_sender = EmailSender(
    Config.SMTP_SERVER,
    Config.SMTP_PORT,
    Config.SMTP_USERNAME,
    Config.SMTP_PASSWORD,
    Config.SMTP_FROM_EMAIL
) if Config.SMTP_SERVER else None

def allowed_file(filename):
    return '.' in filename and \
           filename.rsplit('.', 1)[1].lower() in Config.ALLOWED_EXTENSIONS

@app.route('/api/projects', methods=['GET'])
def get_projects():
    projects = Project.query.order_by(Project.created_at.desc()).all()
    return jsonify([{
        'id': p.id,
        'title': p.title,
        'description': p.description,
        'project_type': p.project_type,
        'student_names': p.student_names,
        'group_name': p.group_name,
        'parent_emails': p.parent_emails,
        'project_file_path': p.project_file_path,
        'created_at': p.created_at.isoformat(),
        'presentations_count': len(p.presentations)
    } for p in projects])

@app.route('/api/projects/<int:project_id>', methods=['GET'])
def get_project(project_id):
    project = Project.query.get_or_404(project_id)
    return jsonify({
        'id': project.id,
        'title': project.title,
        'description': project.description,
        'project_type': project.project_type,
        'student_names': project.student_names,
        'group_name': project.group_name,
        'parent_emails': project.parent_emails,
        'project_file_path': project.project_file_path,
        'created_at': project.created_at.isoformat()
    })

@app.route('/api/projects', methods=['POST'])
def create_project():
    data = request.form
    project_file = request.files.get('project_file')
    
    project = Project(
        title=data['title'],
        description=data.get('description', ''),
        project_type=data['project_type'],
        student_names=data['student_names'],
        group_name=data.get('group_name', ''),
        parent_emails=data.get('parent_emails', '')
    )
    
    if project_file and allowed_file(project_file.filename):
        filename = f"{uuid.uuid4()}_{secure_filename(project_file.filename)}"
        filepath = os.path.join(Config.UPLOAD_FOLDER, 'projects', filename)
        project_file.save(filepath)
        project.project_file_path = filepath
    
    db.session.add(project)
    db.session.commit()
    
    return jsonify({'id': project.id, 'message': '项目创建成功'}), 201

@app.route('/api/projects/<int:project_id>', methods=['PUT'])
def update_project(project_id):
    project = Project.query.get_or_404(project_id)
    data = request.form
    
    project.title = data.get('title', project.title)
    project.description = data.get('description', project.description)
    project.project_type = data.get('project_type', project.project_type)
    project.student_names = data.get('student_names', project.student_names)
    project.group_name = data.get('group_name', project.group_name)
    project.parent_emails = data.get('parent_emails', project.parent_emails)
    
    project_file = request.files.get('project_file')
    if project_file and allowed_file(project_file.filename):
        filename = f"{uuid.uuid4()}_{secure_filename(project_file.filename)}"
        filepath = os.path.join(Config.UPLOAD_FOLDER, 'projects', filename)
        project_file.save(filepath)
        if project.project_file_path and os.path.exists(project.project_file_path):
            os.remove(project.project_file_path)
        project.project_file_path = filepath
    
    db.session.commit()
    return jsonify({'message': '项目更新成功'})

@app.route('/api/projects/<int:project_id>', methods=['DELETE'])
def delete_project(project_id):
    project = Project.query.get_or_404(project_id)
    
    if project.project_file_path and os.path.exists(project.project_file_path):
        os.remove(project.project_file_path)
    
    for pres in project.presentations:
        if pres.audio_file_path and os.path.exists(pres.audio_file_path):
            os.remove(pres.audio_file_path)
    
    db.session.delete(project)
    db.session.commit()
    return jsonify({'message': '项目删除成功'})

@app.route('/api/projects/<int:project_id>/presentations', methods=['GET'])
def get_presentations(project_id):
    presentations = Presentation.query.filter_by(project_id=project_id).order_by(Presentation.created_at.desc()).all()
    return jsonify([{
        'id': p.id,
        'project_id': p.project_id,
        'transcript': p.transcript,
        'speaker_segments': p.speaker_segments,
        'technical_feedback': p.technical_feedback,
        'improvement_suggestions': p.improvement_suggestions,
        'ai_summary': p.ai_summary,
        'warm_feedback': p.warm_feedback,
        'email_sent': p.email_sent,
        'email_sent_at': p.email_sent_at.isoformat() if p.email_sent_at else None,
        'created_at': p.created_at.isoformat()
    } for p in presentations])

@app.route('/api/presentations/<int:presentation_id>', methods=['GET'])
def get_presentation(presentation_id):
    presentation = Presentation.query.get_or_404(presentation_id)
    comments = MentorComment.query.filter_by(presentation_id=presentation_id).all()
    
    return jsonify({
        'id': presentation.id,
        'project_id': presentation.project_id,
        'transcript': presentation.transcript,
        'speaker_segments': presentation.speaker_segments,
        'technical_feedback': presentation.technical_feedback,
        'improvement_suggestions': presentation.improvement_suggestions,
        'ai_summary': presentation.ai_summary,
        'warm_feedback': presentation.warm_feedback,
        'email_sent': presentation.email_sent,
        'email_sent_at': presentation.email_sent_at.isoformat() if presentation.email_sent_at else None,
        'created_at': presentation.created_at.isoformat(),
        'comments': [{
            'id': c.id,
            'mentor_name': c.mentor_name,
            'comment': c.comment,
            'created_at': c.created_at.isoformat()
        } for c in comments]
    })

@app.route('/api/projects/<int:project_id>/presentations', methods=['POST'])
def create_presentation(project_id):
    project = Project.query.get_or_404(project_id)
    audio_file = request.files.get('audio_file')
    
    if not audio_file:
        return jsonify({'error': '请上传音频文件'}), 400
    
    filename = f"{uuid.uuid4()}_{secure_filename(audio_file.filename)}"
    filepath = os.path.join(Config.UPLOAD_FOLDER, 'audio', filename)
    audio_file.save(filepath)
    
    presentation = Presentation(
        project_id=project_id,
        audio_file_path=filepath
    )
    db.session.add(presentation)
    db.session.commit()
    
    return jsonify({
        'id': presentation.id,
        'message': '音频上传成功，正在处理...'
    }), 201

@app.route('/api/presentations/<int:presentation_id>/process', methods=['POST'])
def process_presentation(presentation_id):
    presentation = Presentation.query.get_or_404(presentation_id)
    project = presentation.project
    
    if not presentation.audio_file_path or not os.path.exists(presentation.audio_file_path):
        return jsonify({'error': '音频文件不存在'}), 404
    
    if audio_processor:
        try:
            result = audio_processor.process_audio(presentation.audio_file_path)
            presentation.transcript = result['transcript']
            presentation.speaker_segments = result['speaker_segments']
        except Exception as e:
            return jsonify({'error': f'音频处理失败: {str(e)}'}), 500
    else:
        presentation.transcript = "（音频处理模块未配置）"
        presentation.speaker_segments = []
    
    db.session.commit()
    return jsonify({
        'message': '音频处理完成',
        'transcript': presentation.transcript,
        'speaker_segments': presentation.speaker_segments
    })

@app.route('/api/presentations/<int:presentation_id>/generate-feedback', methods=['POST'])
def generate_feedback(presentation_id):
    presentation = Presentation.query.get_or_404(presentation_id)
    project = presentation.project
    
    if not ai_feedback:
        return jsonify({'error': 'AI反馈生成模块未配置'}), 500
    
    data = request.get_json() or {}
    technical_feedback_input = data.get('technical_feedback', '')
    
    comments = MentorComment.query.filter_by(presentation_id=presentation_id).all()
    mentor_comments = [f"{c.mentor_name}: {c.comment}" for c in comments]
    
    try:
        feedback = ai_feedback.generate_feedback(
            project_title=project.title,
            project_description=project.description,
            student_names=project.student_names,
            project_type=project.project_type,
            transcript=presentation.transcript or '',
            technical_feedback=technical_feedback_input,
            mentor_comments=mentor_comments
        )
        
        presentation.technical_feedback = feedback['technical_feedback']
        presentation.improvement_suggestions = feedback['improvement_suggestions']
        presentation.ai_summary = feedback['ai_summary']
        presentation.warm_feedback = feedback['warm_feedback']
        
        db.session.commit()
        
        return jsonify({
            'message': '反馈生成成功',
            'technical_feedback': presentation.technical_feedback,
            'improvement_suggestions': presentation.improvement_suggestions,
            'ai_summary': presentation.ai_summary,
            'warm_feedback': presentation.warm_feedback
        })
    except Exception as e:
        return jsonify({'error': f'生成反馈失败: {str(e)}'}), 500

@app.route('/api/presentations/<int:presentation_id>/comments', methods=['POST'])
def add_mentor_comment(presentation_id):
    presentation = Presentation.query.get_or_404(presentation_id)
    data = request.get_json()
    
    comment = MentorComment(
        presentation_id=presentation_id,
        mentor_name=data['mentor_name'],
        comment=data['comment']
    )
    db.session.add(comment)
    db.session.commit()
    
    return jsonify({
        'id': comment.id,
        'message': '点评添加成功'
    }), 201

@app.route('/api/presentations/<int:presentation_id>/send-email', methods=['POST'])
def send_email_to_parents(presentation_id):
    presentation = Presentation.query.get_or_404(presentation_id)
    project = presentation.project
    
    if not email_sender:
        return jsonify({'error': '邮件模块未配置'}), 500
    
    if not project.parent_emails:
        return jsonify({'error': '未设置家长邮箱'}), 400
    
    parent_emails = [e.strip() for e in project.parent_emails.split(',') if e.strip()]
    
    success = email_sender.send_parent_email(
        parent_emails=parent_emails,
        student_names=project.student_names,
        project_title=project.title,
        warm_feedback=presentation.warm_feedback or '',
        ai_summary=presentation.ai_summary or '',
        technical_feedback=presentation.technical_feedback or '',
        project_file=project.project_file_path
    )
    
    if success:
        presentation.email_sent = True
        presentation.email_sent_at = datetime.utcnow()
        db.session.commit()
        return jsonify({'message': '邮件发送成功'})
    else:
        return jsonify({'error': '邮件发送失败'}), 500

@app.route('/api/uploads/<folder>/<filename>', methods=['GET'])
def serve_upload(folder, filename):
    return send_from_directory(os.path.join(Config.UPLOAD_FOLDER, folder), filename)

@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({
        'status': 'healthy',
        'audio_processor': audio_processor is not None,
        'ai_feedback': ai_feedback is not None,
        'email_sender': email_sender is not None
    })

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
