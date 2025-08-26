import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../lib/api';

export function HealthCheck() {
  const [status, setStatus] = useState('Loading...');
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/health')
      .then(response => {
        setStatus(response.data.status);
        if (response.data.status === 'ok' && localStorage.getItem('token')) {
          // If server is healthy and user is logged in, redirect to home
          navigate('/');
        }
      })
      .catch(error => {
        setStatus('Error: ' + error.message);
      });
  }, [navigate]);

  return (
    <div>
      <h2>Server Status: {status}</h2>
    </div>
  );
}