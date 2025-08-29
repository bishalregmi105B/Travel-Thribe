from flask import Blueprint, request, jsonify
from database import db
from models.user import User
import logging
from datetime import datetime

# Create blueprint for user videos
user_videos_bp = Blueprint('user_videos', __name__)

# Setup logging
logger = logging.getLogger(__name__)

class VideoJob:
    """Helper class to work with video_jobs table using raw SQL"""
    
    @staticmethod
    def create_job(job_id, user_id, subject, language):
        """Create a new video job in the main database"""
        try:
            from sqlalchemy import text
            sql = text("""
                INSERT INTO video_jobs (job_id, user_id, subject, language, status, progress)
                VALUES (:job_id, :user_id, :subject, :language, :status, :progress)
            """)
            
            db.session.execute(sql, {
                'job_id': job_id,
                'user_id': user_id,
                'subject': subject,
                'language': language,
                'status': 'processing',
                'progress': 0
            })
            db.session.commit()
            return True
        except Exception as e:
            logger.error(f"Error creating video job: {e}")
            db.session.rollback()
            return False
    
    @staticmethod
    def update_progress(job_id, progress, message=None):
        """Update job progress in the main database"""
        try:
            from sqlalchemy import text
            if message:
                sql = text("""
                    UPDATE video_jobs 
                    SET progress = :progress, updated_at = NOW(), error_message = :message
                    WHERE job_id = :job_id
                """)
                db.session.execute(sql, {
                    'job_id': job_id,
                    'progress': progress,
                    'message': message
                })
            else:
                sql = text("""
                    UPDATE video_jobs 
                    SET progress = :progress, updated_at = NOW()
                    WHERE job_id = :job_id
                """)
                db.session.execute(sql, {
                    'job_id': job_id,
                    'progress': progress
                })
            db.session.commit()
            return True
        except Exception as e:
            logger.error(f"Error updating job progress: {e}")
            db.session.rollback()
            return False
    
    @staticmethod
    def complete_job(job_id, video_path):
        """Mark job as completed in the main database"""
        try:
            from sqlalchemy import text
            sql = text("""
                UPDATE video_jobs 
                SET status = 'completed', progress = 100, video_path = :video_path, 
                    completed_at = NOW(), updated_at = NOW()
                WHERE job_id = :job_id
            """)
            db.session.execute(sql, {
                'job_id': job_id,
                'video_path': video_path
            })
            db.session.commit()
            return True
        except Exception as e:
            logger.error(f"Error completing job: {e}")
            db.session.rollback()
            return False
    
    @staticmethod
    def fail_job(job_id, error_message):
        """Mark job as failed in the main database"""
        try:
            from sqlalchemy import text
            sql = text("""
                UPDATE video_jobs 
                SET status = 'failed', error_message = :error_message, updated_at = NOW()
                WHERE job_id = :job_id
            """)
            db.session.execute(sql, {
                'job_id': job_id,
                'error_message': error_message
            })
            db.session.commit()
            return True
        except Exception as e:
            logger.error(f"Error marking job as failed: {e}")
            db.session.rollback()
            return False
    
    @staticmethod
    def cancel_job(job_id):
        """Cancel job in the main database"""
        try:
            from sqlalchemy import text
            sql = text("""
                UPDATE video_jobs 
                SET status = 'cancelled', updated_at = NOW()
                WHERE job_id = :job_id
            """)
            db.session.execute(sql, {'job_id': job_id})
            db.session.commit()
            return True
        except Exception as e:
            logger.error(f"Error canceling job: {e}")
            db.session.rollback()
            return False
    
    @staticmethod
    def get_job(job_id):
        """Get job by ID from the main database"""
        try:
            from sqlalchemy import text
            sql = text("SELECT * FROM video_jobs WHERE job_id = :job_id")
            result = db.session.execute(sql, {'job_id': job_id})
            job = result.fetchone()
            
            if job:
                # Convert to dictionary
                return {
                    'job_id': job.job_id,
                    'user_id': job.user_id,
                    'subject': job.subject,
                    'language': job.language,
                    'status': job.status,
                    'progress': job.progress,
                    'video_path': job.video_path,
                    'created_at': job.created_at,
                    'updated_at': job.updated_at,
                    'completed_at': job.completed_at,
                    'error_message': job.error_message
                }
            return None
        except Exception as e:
            logger.error(f"Error getting job: {e}")
            return None
    
    @staticmethod
    def get_user_jobs(user_id, status=None):
        """Get all jobs for a user from the main database"""
        try:
            from sqlalchemy import text
            if status:
                sql = text("""
                    SELECT * FROM video_jobs 
                    WHERE user_id = :user_id AND status = :status
                    ORDER BY created_at DESC
                """)
                result = db.session.execute(sql, {'user_id': user_id, 'status': status})
            else:
                sql = text("""
                    SELECT * FROM video_jobs 
                    WHERE user_id = :user_id
                    ORDER BY created_at DESC
                """)
                result = db.session.execute(sql, {'user_id': user_id})
            
            jobs = []
            for job in result.fetchall():
                jobs.append({
                    'job_id': job.job_id,
                    'user_id': job.user_id,
                    'subject': job.subject,
                    'language': job.language,
                    'status': job.status,
                    'progress': job.progress,
                    'video_path': job.video_path,
                    'created_at': job.created_at,
                    'updated_at': job.updated_at,
                    'completed_at': job.completed_at,
                    'error_message': job.error_message
                })
            
            return jobs
        except Exception as e:
            logger.error(f"Error getting user jobs: {e}")
            return []

@user_videos_bp.route('/user-videos', methods=['GET'])
def get_user_videos():
    """Get all video generation jobs for a user from the main database"""
    user_id = request.args.get('user_id')
    status = request.args.get('status')
    
    if not user_id:
        return jsonify({
            "status": "error",
            "message": "Missing required parameter: user_id"
        }), 400
    
    try:
        user_id = int(user_id)
    except ValueError:
        return jsonify({
            "status": "error",
            "message": "Invalid user_id format. Must be an integer."
        }), 400
    
    # Get jobs from main database
    jobs = VideoJob.get_user_jobs(user_id, status)
    
    if not jobs:
        return jsonify({
            "status": "success",
            "count": 0,
            "jobs": []
        })
    
    # Add video URLs for completed jobs
    server_url = request.url_root.rstrip('/')
    for job in jobs:
        if job.get('status') == 'completed' and job.get('video_path'):
            job['video_url'] = f"{server_url}/api/audio_generation/video/{job.get('video_path')}"
        
        # Format dates for better readability
        for date_field in ['created_at', 'updated_at', 'completed_at']:
            date_value = job.get(date_field)
            if date_value:
                try:
                    if isinstance(date_value, datetime):
                        job[f'{date_field}_formatted'] = date_value.strftime('%Y-%m-%d %H:%M:%S')
                    elif isinstance(date_value, str):
                        # Handle string dates
                        parsed_date = datetime.fromisoformat(date_value.replace('Z', '+00:00'))
                        job[f'{date_field}_formatted'] = parsed_date.strftime('%Y-%m-%d %H:%M:%S')
                except (ValueError, TypeError) as e:
                    logger.warning(f"Could not format date {date_field}: {e}")
    
    return jsonify({
        "status": "success",
        "count": len(jobs),
        "jobs": jobs
    })

@user_videos_bp.route('/job-status/<job_id>', methods=['GET'])
def get_job_status(job_id):
    """Get job status from the main database"""
    job = VideoJob.get_job(job_id)
    
    if not job:
        return jsonify({
            "status": "error",
            "message": "Job not found or expired"
        }), 404
    
    server_url = request.url_root.rstrip('/')
    
    if job["status"] == "completed":
        video_url = f"{server_url}/api/audio_generation/video/{job['video_path']}"
        return jsonify({
            "status": "success",
            "job_status": job["status"],
            "subject": job["subject"],
            "video_url": video_url,
            "filename": job["video_path"],
            "progress": job["progress"],
            "message": 'Video generation complete'
        })
    elif job["status"] == "failed":
        return jsonify({
            "status": "error",
            "job_status": job["status"],
            "message": job.get("error_message", "Unknown error during processing"),
            "progress": job.get("progress", 0)
        })
    else:
        return jsonify({
            "status": "pending",
            "job_status": job["status"],
            "message": "Video still being generated, please check again later",
            "progress": job.get("progress", 0)
        })