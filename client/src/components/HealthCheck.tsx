import { useEffect, useState } from 'react';
import api from '../lib/api';

interface HealthStatus {
  status: 'ok' | 'error';
  server: string;
  timestamp: string;
}

export function HealthCheck() {
  const [serverStatus, setServerStatus] = useState<HealthStatus | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.get<HealthStatus>('/health')
      .then((response: any) => {
        console.log('Health check successful:', response.data);
        setServerStatus(response.data);
        setError(null);
      })
      .catch((err: any) => {
        console.error('Health check failed:', err.message);
        console.error('Full Axios error:', err);
        console.error('Error code:', err.code);
        console.error('Error config:', err.config);
        setError(err.message || 'Unable to connect to the server.');
        setServerStatus(null);
      });
  }, []);

  const isHealthy = serverStatus?.status === 'ok';

  return (
    <div className={`fixed bottom-4 right-4 p-3 rounded-lg shadow-lg text-sm font-medium ${isHealthy ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
      {error ? `Server Error: ${error}` : `Server: ${serverStatus?.status}, Status: ${serverStatus?.server}`}
    </div>
  );
}