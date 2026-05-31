from flask_sqlalchemy import SQLAlchemy
from datetime import datetime

db = SQLAlchemy()

def init_db(app):
    """Initialize the database with the Flask app."""
    db.init_app(app)
    with app.app_context():
        # Create all tables
        db.create_all()

class AnalysisHistory(db.Model):
    """Model to store compilation feature data and time."""
    __tablename__ = 'analysis_history'
    
    id = db.Column(db.Integer, primary_key=True)
    filename = db.Column(db.String(255), nullable=False)
    instructions = db.Column(db.Integer, nullable=False)
    branches = db.Column(db.Integer, nullable=False)
    loops = db.Column(db.Integer, nullable=False)
    functions = db.Column(db.Integer, nullable=False)
    comparisons = db.Column(db.Integer, nullable=False)
    predicted_time = db.Column(db.Float, nullable=False)
    recommendations = db.Column(db.JSON, nullable=True) # New JSON column for advisor
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'filename': self.filename,
            'features': {
                'instructions': self.instructions,
                'branches': self.branches,
                'loops': self.loops,
                'functions': self.functions,
                'comparisons': self.comparisons
            },
            'predicted_time': self.predicted_time,
            'recommendations': self.recommendations,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }
