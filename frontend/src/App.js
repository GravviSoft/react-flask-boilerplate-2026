import React, { useEffect, useState } from 'react';

const apiBase = process.env.REACT_APP_API_BASE_URL || '/api';

export default function App() {
  const [health, setHealth] = useState(null);
  const [message, setMessage] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      fetch(`${apiBase}/health`).then((res) => {
        if (!res.ok) throw new Error('Failed to load backend health check');
        return res.json();
      }),
      fetch(`${apiBase}/message`).then((res) => {
        if (!res.ok) throw new Error('Failed to load backend message');
        return res.json();
      }),
    ])
      .then(([healthData, messageData]) => {
        setHealth(healthData);
        setMessage(messageData);
      })
      .catch((err) => setError(err.message));
  }, []);

  return (
    <div style={{ maxWidth: 900, margin: '60px auto', padding: '0 20px', fontFamily: 'Arial, sans-serif' }}>
      <h1>Flask + React + Traefik Starter</h1>
      <p>
        This starter is built for running multiple apps locally at the same time using hostnames instead of
        juggling ports.
      </p>

      <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 10, padding: 20, marginBottom: 20 }}>
        <h2>Default pattern</h2>
        <p style={{ marginBottom: 8 }}><strong>App:</strong> {window.location.origin}</p>
        <p style={{ marginBottom: 0 }}><strong>API:</strong> {`${window.location.origin}/api`}</p>
      </div>

      <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 10, padding: 20, marginBottom: 20 }}>
        <h2>Backend health</h2>
        {error && <p>{error}</p>}
        {!error && !health && <p>Loading...</p>}
        {health && <pre style={{ whiteSpace: 'pre-wrap', margin: 0 }}>{JSON.stringify(health, null, 2)}</pre>}
      </div>

      <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 10, padding: 20 }}>
        <h2>Backend message</h2>
        {message && <pre style={{ whiteSpace: 'pre-wrap', margin: 0 }}>{JSON.stringify(message, null, 2)}</pre>}
      </div>
    </div>
  );
}
