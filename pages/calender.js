
import React, { useState, useEffect } from 'react';
import axios from 'axios';

const Calendar = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [events, setEvents] = useState([]);
  const [eventTitle, setEventTitle] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [eventTime, setEventTime] = useState('');
  const [user, setUser] = useState(null);
  
  // Google OAuth configuration
  const CLIENT_ID = '1026177937499-7fusihpvfl0vs8m3qurh9arbmmlb0ed7.apps.googleusercontent.com'; // Replace with your Google Client ID
  const REDIRECT_URI = 'http://localhost:3000/calender'; // Ensure this matches your redirect URL
  const SCOPE = 'https://www.googleapis.com/auth/userinfo.profile https://www.googleapis.com/auth/userinfo.email';

  const loginWithGoogle = () => {
    const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${CLIENT_ID}&redirect_uri=${REDIRECT_URI}&response_type=token&scope=${SCOPE}`;
    window.location.href = authUrl;
  };

  const logoutUser = () => {
    setUser(null); // Clear the user state
    localStorage.removeItem('user'); // Clear user from local storage
    window.location.href = '/calender'; // Redirect to the calendar page (or wherever you want)
  };

  const handleLoginResponse = (hash) => {
    const params = new URLSearchParams(hash.replace('#', '?'));
    const accessToken = params.get('access_token');

    if (accessToken) {
      // Fetch user information using the access token
      axios.get('https://www.googleapis.com/oauth2/v1/userinfo?access_token=' + accessToken)
        .then(response => {
          setUser(response.data);
          localStorage.setItem('user', JSON.stringify(response.data)); // Store user data
        })
        .catch(err => console.error('Error fetching user info:', err));
    }
  };

  useEffect(() => {
    // Check if user is logged in on component mount
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }

    // Handle the redirect response from Google
    if (window.location.hash) {
      handleLoginResponse(window.location.hash);
    }
  }, []);

  const handleAddEvent = () => {
    const eventDateTime = new Date(eventDate);
    if (eventTime) {
      const [hours, minutes] = eventTime.split(':');
      eventDateTime.setHours(hours);
      eventDateTime.setMinutes(minutes);
    }
    setEvents((prevEvents) => [
      ...prevEvents,
      { title: eventTitle, date: eventDateTime }
    ]);
    setEventTitle('');
    setEventDate('');
    setEventTime('');
  };

  const handleDeleteEvent = (index) => {
    setEvents((prevEvents) => prevEvents.filter((_, i) => i !== index));
  };

  const handleSetReminder = async (event) => {
    if (!user) {
      alert('Please log in to set a reminder');
      return;
    }
  
    // Calculate reminder time (30 minutes before the event)
    const reminderTime = new Date(event.date);
    reminderTime.setMinutes(reminderTime.getMinutes() - 30);
  
    const eventDetails = {
      user_email: user.email,   // User's email
      user_name: user.name,      // User's name
      event_title: event.title,   // Event title
      event_date: event.date.toISOString(), // Event date in ISO format
      reminder_time: reminderTime.toISOString(), // Reminder time in ISO format
      reminder_sent: false       // Initial state for reminder sent
    };
  
    try {
      const response = await axios.post('http://localhost:8000/user_events/', eventDetails);
      alert(response.data.message); // Notify success
    } catch (error) {
      console.error('Error sending reminder:', error);
      alert('Failed to set reminder. Please try again.'); // Notify failure
    }
  };
  
  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif', backgroundColor: '#f9f9f9', borderRadius: '8px', boxShadow: '0 2px 10px rgba(0, 0, 0, 0.1)', maxWidth: '600px', margin: 'auto' }}>
      <h1 style={{ textAlign: 'center', color: '#333' }}>{currentDate.toLocaleString('default', { month: 'long' })} {currentDate.getFullYear()}</h1>
      
      <div style={{ textAlign: 'center', marginBottom: '20px' }}>
        {user ? (
          <>
            <p style={{ color: '#555', margin: '5px 0' }}>Welcome, {user.name}!</p>
            <button onClick={logoutUser} style={buttonStyle}>Logout</button>
          </>
        ) : (
          <button onClick={loginWithGoogle} style={buttonStyle}>Login with Google</button>
        )}
      </div>

      {/* Calendar navigation */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
        <button onClick={() => setCurrentDate(new Date(currentDate.setMonth(currentDate.getMonth() - 1)))} style={navButtonStyle}>Previous</button>
        <button onClick={() => setCurrentDate(new Date(currentDate.setMonth(currentDate.getMonth() + 1)))} style={navButtonStyle}>Next</button>
      </div>

      {/* Event creation form */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <input type="text" value={eventTitle} onChange={(e) => setEventTitle(e.target.value)} placeholder="Event Title" style={inputStyle} />
        <input type="date" value={eventDate} onChange={(e) => setEventDate(e.target.value)} style={inputStyle} />
        <input type="time" value={eventTime} onChange={(e) => setEventTime(e.target.value)} style={inputStyle} />
        <button onClick={handleAddEvent} style={buttonStyle}>Add Event</button>
      </div>

      {/* List of Events */}
      <div style={{ marginTop: '20px', maxHeight: '300px', overflowY: 'auto' }}>
        {events.length === 0 ? (
          <p style={{ textAlign: 'center', color: '#888' }}>No events added yet.</p>
        ) : (
          events.map((event, index) => (
            <div key={index} style={eventStyle}>
              <p style={{ margin: '5px 0', color: '#333' }}>{event.title} - {event.date.toLocaleString()}</p>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <button onClick={() => handleSetReminder(event)} style={buttonStyle}>Set Reminder</button>
                <button onClick={() => handleDeleteEvent(index)} style={{ ...buttonStyle, backgroundColor: '#f44336' }}>Delete</button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

const buttonStyle = {
  backgroundColor: '#4CAF50', // Green
  color: 'white',
  padding: '10px 15px',
  margin: '5px',
  border: 'none',
  borderRadius: '5px',
  cursor: 'pointer',
  fontSize: '16px',
  transition: 'background-color 0.3s',
};

const navButtonStyle = {
  ...buttonStyle,
  flex: 1,
  margin: '0 10px',
};

const inputStyle = {
  padding: '10px',
  margin: '10px 0',
  border: '1px solid #ccc',
  borderRadius: '5px',
  width: '100%',
  maxWidth: '300px',
};

const eventStyle = {
  padding: '10px',
  margin: '10px 0',
  border: '1px solid #eee',
  borderRadius: '5px',
  backgroundColor: '#fff',
  boxShadow: '0 1px 5px rgba(0, 0, 0, 0.1)',
};

export default Calendar;
