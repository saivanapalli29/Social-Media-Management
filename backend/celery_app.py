from celery import Celery
from celery.schedules import crontab
from sqlalchemy.orm import Session
from main import send_email  # Import your send_email function
from database import SessionLocal  # Import your database session
from models import UserEvent  # Import your UserEvent model
from datetime import datetime  # Import datetime
import logging

# Adjust the Redis URL to your ,custom port, e.g., 6380
celery_app = Celery(
    broker='redis://13.201.21.110:6379/0', 
    backend='redis://13.201.21.110:6379/0'
)

celery_app.conf.update(
    task_serializer="json",
    result_serializer="json",
    accept_content=["json"],
    timezone="UTC",
    enable_utc=True,
)

celery_app.conf.beat_schedule = {
    'check-for-upcoming-events-every-minute': { 
        'task': 'check_for_upcoming_events',
        'schedule': crontab(),  # Run every minute
    },
}
celery_app.autodiscover_tasks()

# Configure logging
logger = logging.getLogger(__name__)

@celery_app.task(name='check_for_upcoming_events')
def check_for_upcoming_events():
    db: Session = SessionLocal()
    try:
        upcoming_events = db.query(UserEvent).filter(
            UserEvent.reminder_time <= datetime.now(),
            UserEvent.reminder_sent == False
        ).all()

        for event in upcoming_events:
            send_reminder_email.delay(event.id)
    finally:
        db.close()

@celery_app.task
def send_reminder_email(event_id):
    logger.info(f"send_reminder_email called with event_id: {event_id}")
    db = SessionLocal()
    try:
        event = db.query(UserEvent).filter(UserEvent.id == event_id).first()
        if event:
            # Send the reminder email
            send_email(event.user_email, event.event_title, event.event_date)

            # Mark the reminder as sent
            event.reminder_sent = True

            # Commit the changes to the database
            db.commit()

            # Delete the event record after sending the reminder
            db.delete(event)
            db.commit()  # Commit the deletion

            logger.info(f"Reminder sent and event {event_id} deleted from the database.")
        else:
            logger.warning(f"No event found for event_id: {event_id}")  # Optional logging
    except Exception as e:
        db.rollback()  # Rollback if there's any error
        logger.error(f"Error sending reminder email for event_id {event_id}: {e}")
    finally:
        db.close()
