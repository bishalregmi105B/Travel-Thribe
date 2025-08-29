# Addition Routes Package
# This package contains additional API routes for the SkillDarbar API

from .ai_routes import ai_bp
from .ai_call_routes import ai_call_bp

__all__ = ['ai_bp', 'ai_call_bp'] 