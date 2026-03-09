import React from 'react';

interface Props {
  qrCode: string | null;
}

export function QRDisplay({ qrCode }: Props) {
  if (!qrCode) return null;

  return (
    <div style={{ textAlign: 'center', margin: '20px 0' }}>
      <h3>Scan QR Code with WhatsApp</h3>
      <img
        src={qrCode}
        alt="WhatsApp QR Code"
        style={{ width: 280, height: 280, border: '2px solid #25D366', borderRadius: 8 }}
      />
    </div>
  );
}
