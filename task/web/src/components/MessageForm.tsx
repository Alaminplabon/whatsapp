import React, { useState } from 'react';

const API_URL = 'http://localhost:3001';

export function MessageForm() {
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [result, setResult] = useState<{ success: boolean; message: string } | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);

    try {
      const res = await fetch(`${API_URL}/api/messages/send`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, message }),
      });
      const data = await res.json();
      setResult(data);
      if (data.success) {
        setPhone('');
        setMessage('');
      }
    } catch {
      setResult({ success: false, message: 'Failed to connect to API' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ maxWidth: 400, margin: '20px auto' }}>
      <h3>Send Test Message</h3>
      <div style={{ marginBottom: 12 }}>
        <input
          type="text"
          placeholder="Phone number (e.g. 8801XXXXXXXXX)"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          style={inputStyle}
        />
      </div>
      <div style={{ marginBottom: 12 }}>
        <textarea
          placeholder="Message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          rows={4}
          style={{ ...inputStyle, resize: 'vertical' }}
        />
      </div>
      <button type="submit" disabled={loading} style={buttonStyle}>
        {loading ? 'Sending...' : 'Send Message'}
      </button>
      {result && (
        <div
          style={{
            marginTop: 12,
            padding: 12,
            borderRadius: 6,
            backgroundColor: result.success ? '#d4edda' : '#f8d7da',
            color: result.success ? '#155724' : '#721c24',
          }}
        >
          {result.message}
        </div>
      )}
    </form>
  );
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '10px 12px',
  border: '1px solid #ddd',
  borderRadius: 6,
  fontSize: 14,
  boxSizing: 'border-box',
};

const buttonStyle: React.CSSProperties = {
  width: '100%',
  padding: '10px 16px',
  backgroundColor: '#25D366',
  color: '#fff',
  border: 'none',
  borderRadius: 6,
  fontSize: 16,
  fontWeight: 600,
  cursor: 'pointer',
};
