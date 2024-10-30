import React, { useState } from 'react';
import axios from 'axios'; // Import axios for API calls
import { account } from './appwrite';



const Calendar = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [events, setEvents] = useState([]); // State to store events
  const [eventTitle, setEventTitle] = useState(''); // State to store new event title
  const [eventDate, setEventDate] = useState(''); // State to store event date
  const [eventTime, setEventTime] = useState(''); // State to store event time
  const [reminderTime, setReminderTime] = useState(''); // State to store reminder time
  const [userEmail, setUserEmail] = useState(''); // State to store user's email

  // Get the month and year for the currentDate
  const month = currentDate.getMonth();
  const year = currentDate.getFullYear();

  // Get the first day of the month
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);

  // Get the days of the week
  const daysInMonth = lastDay.getDate();
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  // Get the day of the week of the first day of the month
  const startDay = firstDay.getDay(); // 0 (Sunday) to 6 (Saturday)

  // Create an array to fill in the blanks before the first day of the month
  const blankDays = Array.from({ length: startDay }, (_, i) => '');

  // Function to go to the previous month
  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  // Function to go to the next month
  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  // Function to add an event
  const handleAddEvent = () => {
    const eventDateTime = new Date(eventDate);

    // Add time to the event date if time is provided
    if (eventTime) {
      const [hours, minutes] = eventTime.split(':');
      eventDateTime.setHours(hours);
      eventDateTime.setMinutes(minutes);
    }

    setEvents((prevEvents) => [
      ...prevEvents,
      { title: eventTitle, date: eventDateTime, reminder: reminderTime },
    ]);
    // Clear fields after adding event
    setEventTitle('');
    setEventDate('');
    setEventTime('');
    setReminderTime('');
  };

  // Function to delete an event
  const handleDeleteEvent = (index) => {
    setEvents((prevEvents) => prevEvents.filter((_, i) => i !== index));
  };

  // Function to handle reminder
  const handleSetReminder = async (event) => {
    const eventDetails = {
      title: event.title,
      date: event.date.toISOString(), // Send the date as a string
      reminder: event.reminder,
      email: userEmail, // Include the user's email
    };

    try {
      const response = await axios.post('YOUR_BACKEND_API/send-reminder', eventDetails);
      alert(`Reminder set for "${event.title}" on ${event.date.toLocaleString()}.`);
    } catch (error) {
      console.error('Error sending reminder:', error);
      alert('Failed to set reminder. Please try again.');
    }
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif', backgroundColor: '#f9f9f9' }}>
      <h1 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '20px', textAlign: 'center' }}>
        {currentDate.toLocaleString('default', { month: 'long' })} {year}
      </h1>
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '20px' }}>
        <button onClick={handlePrevMonth} style={{ margin: '0 10px', padding: '10px 15px', backgroundColor: '#007BFF', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
          Previous
        </button>
        <button onClick={handleNextMonth} style={{ margin: '0 10px', padding: '10px 15px', backgroundColor: '#007BFF', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
          Next
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', marginTop: '20px' }}>
        {/* Render day names */}
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day, index) => (
          <div key={index} style={{ textAlign: 'center', fontWeight: 'bold' }}>
            {day}
          </div>
        ))}

        {/* Render blank days */}
        {blankDays.map((_, index) => (
          <div key={index} style={{ textAlign: 'center' }}></div>
        ))}

        {/* Render days of the month */}
        {days.map((day, index) => {
          const eventOnDay = events.filter((event) =>
            event.date.toDateString() === new Date(year, month, day).toDateString()
          );

          return (
            <div
              key={index}
              style={{
                textAlign: 'center',
                padding: '10px',
                border: '1px solid #ddd',
                position: 'relative',
                cursor: 'pointer',
              }}
            >
              <div>{day}</div>
              {eventOnDay.length > 0 && (
                <div style={{ color: 'green', fontSize: '12px', marginTop: '5px' }}>
                  {eventOnDay.length} Event(s)
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Event creation form */}
      <div style={{ marginTop: '20px', border: '1px solid #ddd', padding: '20px', backgroundColor: '#fff' }}>
        <h2 style={{ fontSize: '18px', fontWeight: 'bold' }}>Add Event:</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '10px' }}>
          <input
            type="text"
            value={eventTitle}
            onChange={(e) => setEventTitle(e.target.value)}
            placeholder="Event Title"
            style={{ border: '1px solid #ccc', borderRadius: '4px', padding: '10px', width: '100%', fontSize: '16px' }}
            required
          />
          <input
            type="date"
            value={eventDate}
            onChange={(e) => setEventDate(e.target.value)}
            style={{ border: '1px solid #ccc', borderRadius: '4px', padding: '10px', width: '100%', fontSize: '16px' }}
            required
          />
          <input
            type="time"
            value={eventTime}
            onChange={(e) => setEventTime(e.target.value)}
            style={{ border: '1px solid #ccc', borderRadius: '4px', padding: '10px', width: '100%', fontSize: '16px' }}
          />
          <input
            type="time"
            value={reminderTime}
            onChange={(e) => setReminderTime(e.target.value)}
            placeholder="Reminder Time (optional)"
            style={{ border: '1px solid #ccc', borderRadius: '4px', padding: '10px', width: '100%', fontSize: '16px' }}
          />
         
          <button onClick={handleAddEvent} style={{ backgroundColor: '#28a745', color: 'white', padding: '10px 15px', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
            Add Event
          </button>
        </div>
      </div>

      {/* Display events */}
      <div style={{ marginTop: '20px' }}>
        <h2 style={{ fontSize: '18px', fontWeight: 'bold' }}>Events:</h2>
        {events.length > 0 ? (
          events.map((event, index) => (
            <div key={index} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px', border: '1px solid #ddd', marginBottom: '10px' }}>
              <div>
                <strong>{event.title}</strong> - {event.date.toLocaleString()}
                <button onClick={() => handleSetReminder(event)} style={{ marginLeft: '10px', backgroundColor: '#007BFF', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                  Login to Set Reminder
                </button>
              </div>
              <button onClick={() => handleDeleteEvent(index)} style={{ backgroundColor: 'red', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                Delete
              </button>
            </div>
          ))
        ) : (
          <p>No events scheduled.</p>
        )}
      </div>
    </div>
  );
};

export default Calendar;
