import { useEffect, useState, useRef } from 'react';
import { io, Socket } from 'socket.io-client';

const API_URL = 'http://localhost:3001';

export type ConnectionStatus =
  | 'disconnected'
  | 'connecting'
  | 'waiting_for_scan'
  | 'connected'
  | 'reconnecting'
  | 'failed';

export function useSocket() {
  const [qrCode, setQrCode] = useState<string | null>(null);
  const [status, setStatus] = useState<ConnectionStatus>('disconnected');
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    const socket = io(API_URL);
    socketRef.current = socket;

    socket.on('connect', () => {
      setStatus('connecting');
    });

    socket.on('qr', (qr: string) => {
      setQrCode(qr);
      setStatus('waiting_for_scan');
    });

    socket.on('status', (newStatus: ConnectionStatus) => {
      setStatus(newStatus);
      if (newStatus === 'connected') {
        setQrCode(null);
      }
    });

    socket.on('disconnect', () => {
      setStatus('disconnected');
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  return { qrCode, status };
}
