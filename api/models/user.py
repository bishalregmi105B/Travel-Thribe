from database import db
from werkzeug.security import generate_password_hash, check_password_hash
from datetime import datetime
import json

class User(db.Model):
    __tablename__ = 'users'

    id = db.Column(db.Integer, primary_key=True)
    first_name = db.Column(db.String(50), nullable=False)
    last_name = db.Column(db.String(50), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(255), nullable=False)
    phone = db.Column(db.String(20), nullable=True)
    country = db.Column(db.String(50), nullable=True)
    avatar = db.Column(db.String(255), nullable=True)
    date_of_birth = db.Column(db.Date, nullable=True)
    gender = db.Column(db.Enum('Male', 'Female', 'Other', 'Prefer not to say'), nullable=True)
    
    # Preferences
    preferred_language = db.Column(db.String(10), default='en')
    currency_preference = db.Column(db.String(3), default='USD')
    newsletter_subscribed = db.Column(db.Boolean, default=True)
    email_notifications = db.Column(db.Boolean, default=True)
    
    # Activity preferences (stored as JSON)
    activity_preferences = db.Column(db.Text, nullable=True)  # JSON array of activities
    
    # Account status
    is_active = db.Column(db.Boolean, default=True)
    email_verified = db.Column(db.Boolean, default=False)
    last_login = db.Column(db.DateTime, nullable=True)
    
    # Timestamps
    created_at = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    def set_password(self, password):
        """Hash and set the user's password."""
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        """Check if provided password matches the hash."""
        return check_password_hash(self.password_hash, password)

    def set_activity_preferences(self, preferences):
        """Set activity preferences as JSON."""
        if isinstance(preferences, list):
            self.activity_preferences = json.dumps(preferences)
        else:
            self.activity_preferences = preferences

    def get_activity_preferences(self):
        """Get activity preferences as list."""
        if self.activity_preferences:
            try:
                return json.loads(self.activity_preferences)
            except:
                return []
        return []

    def update_last_login(self):
        """Update the last login timestamp."""
        self.last_login = datetime.utcnow()
        self.save()

    def save(self):
        """Save the user to database."""
        db.session.add(self)
        db.session.commit()

    def delete(self):
        """Delete the user from database."""
        db.session.delete(self)
        db.session.commit()

    @staticmethod
    def get_by_id(user_id):
        """Get user by ID."""
        return User.query.get(user_id)

    @staticmethod
    def get_by_email(email):
        """Get user by email."""
        return User.query.filter_by(email=email).first()

    @staticmethod
    def get_all_users(page=1, per_page=20, active_only=True):
        """Get all users with pagination."""
        query = User.query
        if active_only:
            query = query.filter_by(is_active=True)
        return query.paginate(
            page=page, 
            per_page=per_page, 
            error_out=False
        )

    def to_dict(self, include_sensitive=False):
        """Convert user to dictionary."""
        user_dict = {
            'id': self.id,
            'first_name': self.first_name,
            'last_name': self.last_name,
            'email': self.email,
            'phone': self.phone,
            'country': self.country,
            'avatar': self.avatar,
            'date_of_birth': self.date_of_birth.isoformat() if self.date_of_birth else None,
            'gender': self.gender,
            'preferred_language': self.preferred_language,
            'currency_preference': self.currency_preference,
            'newsletter_subscribed': self.newsletter_subscribed,
            'email_notifications': self.email_notifications,
            'activity_preferences': self.get_activity_preferences(),
            'is_active': self.is_active,
            'email_verified': self.email_verified,
            'last_login': self.last_login.isoformat() if self.last_login else None,
            'created_at': self.created_at.isoformat(),
            'updated_at': self.updated_at.isoformat()
        }
        
        if include_sensitive:
            user_dict['password_hash'] = self.password_hash
            
        return user_dict

    def __repr__(self):
        return f'<User {self.first_name} {self.last_name} ({self.email})>'
