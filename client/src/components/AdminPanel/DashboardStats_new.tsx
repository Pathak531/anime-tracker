import React, { useState, useEffect } from 'react';
import api from '../../lib/api';

// Define the structure of the stats data
interface DashboardStatsData {
  totalUsers: number;
  totalShows: number;
  totalClubs: number;
  activeDiscussions: number;
}

const DashboardStats: React.FC = () => {
  const [stats, setStats] = useState<DashboardStatsData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        // Assuming an API endpoint like this exists
        const response = await api.get<DashboardStatsData>('/admin/stats');
        setStats(response.data);
        setError(null);
      } catch (err: unknown) {
        if (err && typeof err === 'object' && 'response' in err) {
          const axiosErr = err as any;
          setError(axiosErr.response?.data?.message || 'An unexpected API error occurred.');
        } else if (err instanceof Error) {
          setError(err.message);
        } else {
          setError('An unexpected error occurred.');
        }
        setStats(null);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) {
    return <div>Loading stats...</div>;
  }

  if (error) {
    return <div style={{ color: 'red' }}>Error: {error}</div>;
  }

  return (
    <div>
      <h2>Dashboard Stats</h2>
      {stats ? (
        <ul>
          <li>Total Users: {stats.totalUsers}</li>
          <li>Total Shows: {stats.totalShows}</li>
          <li>Total Clubs: {stats.totalClubs}</li>
          <li>Active Discussions: {stats.activeDiscussions}</li>
        </ul>
      ) : (
        <p>No stats available.</p>
      )}
    </div>
  );
};

export default DashboardStats;