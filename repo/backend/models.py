from datetime import datetime
from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()

class Project(db.Model):
    __tablename__ = 'projects'
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text)
    project_type = db.Column(db.String(50), nullable=False)
    student_names = db.Column(db.String(500), nullable=False)
    group_name = db.Column(db.String(100))
    parent_emails = db.Column(db.String(500))
    project_file_path = db.Column(db.String(500))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    presentations = db.relationship('Presentation', backref='project', lazy=True)

class Presentation(db.Model):
    __tablename__ = 'presentations'
    id = db.Column(db.Integer, primary_key=True)
    project_id = db.Column(db.Integer, db.ForeignKey('projects.id'), nullable=False)
    audio_file_path = db.Column(db.String(500))
    transcript = db.Column(db.Text)
    speaker_segments = db.Column(db.JSON)
    technical_feedback = db.Column(db.Text)
    improvement_suggestions = db.Column(db.Text)
    ai_summary = db.Column(db.Text)
    warm_feedback = db.Column(db.Text)
    email_sent = db.Column(db.Boolean, default=False)
    email_sent_at = db.Column(db.DateTime)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class MentorComment(db.Model):
    __tablename__ = 'mentor_comments'
    id = db.Column(db.Integer, primary_key=True)
    presentation_id = db.Column(db.Integer, db.ForeignKey('presentations.id'), nullable=False)
    mentor_name = db.Column(db.String(100), nullable=False)
    comment = db.Column(db.Text, nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
