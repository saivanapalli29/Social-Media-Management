from sqlalchemy import Integer, String, DateTime, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.ext.declarative import declarative_base

Base = declarative_base()

class User(Base):
    __tablename__ = 'users'
    
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    google_id: Mapped[str] = mapped_column(String, unique=True, nullable=False)
    name: Mapped[str] = mapped_column(String, nullable=False)
    email: Mapped[str] = mapped_column(String, unique=True, nullable=False)
    profile_pic: Mapped[str] = mapped_column(String, nullable=True)  # Specify nullable=True for optional fields
    events: Mapped[list["Event"]] = relationship('Event', back_populates='user', cascade="all, delete-orphan") #one to many relationship

class Event(Base):
    __tablename__ = 'events'
    
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    title: Mapped[str] = mapped_column(String, nullable=False)
    date: Mapped[DateTime] = mapped_column(DateTime, nullable=False)
    time: Mapped[DateTime] = mapped_column(DateTime, nullable=False)
    user_id: Mapped[int] = mapped_column(Integer, ForeignKey('users.id'), nullable=False)
    user: Mapped["User"] = relationship('User', back_populates='events')
    
    # Ensure a one-to-one relationship with Reminder
    reminder: Mapped["Reminder"] = relationship('Reminder', back_populates='event', uselist=False, cascade="all, delete-orphan")
class Reminder(Base):
    __tablename__ = 'reminders'
    
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    event_id: Mapped[int] = mapped_column(Integer, ForeignKey('events.id'), nullable=False)
    reminder_time: Mapped[DateTime] = mapped_column(DateTime, nullable=False)
    email: Mapped[str] = mapped_column(String, nullable=False)
    event: Mapped["Event"] = relationship('Event', back_populates='reminders') 