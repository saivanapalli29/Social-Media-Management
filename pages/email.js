import React, { useState, useEffect } from 'react';

const EmailPage = () => {
  const [emails, setEmails] = useState([]); // State to store received emails
  const [recipient, setRecipient] = useState('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');

  const handleSendEmail = async () => {
    const newEmail = {
      id: emails.length + 1, // Assuming a simple incremental ID for demonstration
      from: 'you@example.com', // Replace with the sender's email
      to: recipient,
      subject,
      body,
    };

    // Simulate sending email by adding it to the emails list
    setEmails((prevEmails) => [...prevEmails, newEmail]);

    // Reset form fields
    setRecipient('');
    setSubject('');
    setBody('');

    // Simulate an API call if you were sending this to a backend
    // await fetch('/api/sendEmail', {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify(newEmail),
    // });
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif', backgroundColor: '#f9f9f9' }}>
      <h1 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '20px' }}>Compose Email</h1>
      <form onSubmit={(e) => { e.preventDefault(); handleSendEmail(); }} style={{ marginBottom: '40px' }}>
        <input
          type="email"
          value={recipient}
          onChange={(e) => setRecipient(e.target.value)}
          placeholder="Recipient"
          style={{ border: '1px solid #ccc', borderRadius: '4px', padding: '10px', width: '100%', marginBottom: '10px', fontSize: '16px' }}
          required
        />
        <input
          type="text"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Subject"
          style={{ border: '1px solid #ccc', borderRadius: '4px', padding: '10px', width: '100%', marginBottom: '10px', fontSize: '16px' }}
          required
        />
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Email body"
          style={{ border: '1px solid #ccc', borderRadius: '4px', padding: '10px', width: '100%', marginBottom: '10px', fontSize: '16px' }}
          rows="5"
          required
        />
        <button type="submit" style={{ backgroundColor: '#007BFF', color: '#fff', padding: '10px 15px', border: 'none', borderRadius: '4px', fontSize: '16px', cursor: 'pointer' }}>
          Send
        </button>
      </form>

      <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '10px' }}>Received Emails</h2>
      <div style={{ marginTop: '20px' }}>
        {emails.map((email) => (
          <div key={email.id} style={{ border: '1px solid #ddd', borderRadius: '4px', padding: '15px', marginBottom: '10px', backgroundColor: '#fff' }}>
            <h3 style={{ fontWeight: 'bold', fontSize: '16px' }}>{email.from}</h3>
            <p style={{ fontWeight: '600', fontSize: '14px', margin: '5px 0' }}>{email.subject}</p>
            <p style={{ fontSize: '14px', color: '#555' }}>{email.body}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default EmailPage;
