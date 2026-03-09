import React from 'react';
import type { ConnectionStatus } from '../hooks/useSocket';

const statusConfig: Record<ConnectionStatus, { color: string; label: string }> = {
  connected: { color: '#25D366', label: 'Connected' },
  disconnected: { color: '#dc3545', label: 'Disconnected' },
  connecting: { color: '#ffc107', label: 'Connecting...' },
  waiting_for_scan: { color: '#17a2b8', label: 'Waiting for QR Scan' },
  reconnecting: { color: '#fd7e14', label: 'Reconnecting...' },
  failed: { color: '#dc3545', label: 'Connection Failed' },
};

interface Props {
  status: ConnectionStatus;
}

export function StatusBadge({ status }: Props) {
  const config = statusConfig[status];
  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 8,
        padding: '8px 16px',
        borderRadius: 20,
        backgroundColor: `${config.color}20`,
        border: `1px solid ${config.color}`,
        fontSize: 14,
        fontWeight: 600,
      }}
    >
      <span
        style={{
          width: 10,
          height: 10,
          borderRadius: '50%',
          backgroundColor: config.color,
        }}
      />
      {config.label}
    </div>
  );
}
