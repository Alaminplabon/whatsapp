import React from 'react';
import { useSocket } from './hooks/useSocket';
import { QRDisplay } from './components/QRDisplay';
import { StatusBadge } from './components/StatusBadge';
import { MessageForm } from './components/MessageForm';

export default function App() {
  const { qrCode, status } = useSocket();

  return (
    <div style={{ fontFamily: 'system-ui, sans-serif', maxWidth: 600, margin: '0 auto', padding: 20 }}>
      <h1 style={{ textAlign: 'center' }}>WhatsApp API Dashboard</h1>

      <div style={{ textAlign: 'center', marginBottom: 20 }}>
        <StatusBadge status={status} />
      </div>

      <QRDisplay qrCode={qrCode} />

      {status === 'connected' && <MessageForm />}

      {status !== 'connected' && status !== 'waiting_for_scan' && (
        <p style={{ textAlign: 'center', color: '#666' }}>
          Waiting for WhatsApp connection...
        </p>
      )}
    </div>
  );
}
