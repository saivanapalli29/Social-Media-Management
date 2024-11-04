from sqlalchemy import Column, Integer, String, DateTime, Boolean
from sqlalchemy.ext.declarative import declarative_base

Base = declarative_base()

class UserEvent(Base):
    __tablename__ = 'user_events'

    id = Column(Integer, primary_key=True, index=True)  # Unique identifier for the event
    user_email = Column(String, nullable=False, index=True)  # User's email (used for identification)
    user_name = Column(String, nullable=False)  # User's name (optional)
    event_title = Column(String, nullable=False)  # Title of the event
    event_date = Column(DateTime, nullable=False, index=True)  # Date and time of the event
    reminder_time = Column(DateTime, nullable=True)  # Date and time for reminder (30 minutes before the event)
    reminder_sent = Column(Boolean, default=False)  # Flag indicating whether the reminder has been sent

    def __repr__(self):
        return (f"<UserEvent(id={self.id}, user_email='{self.user_email}', "
                f"user_name='{self.user_name}', event_title='{self.event_title}', "
                f"event_date='{self.event_date}', reminder_sent={self.reminder_sent})>")
