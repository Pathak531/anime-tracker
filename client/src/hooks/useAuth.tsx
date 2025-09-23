import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../utils/api';

interface User {
  id: string;
  username: string;
  email: string;
  bio?: string;
  isWatchlistPublic?: boolean;
  isAdmin?: boolean;
  preferences?: {
    favoriteGenres?: string[];
    avoidGenres?: string[];
    mediaTypes?: ('movie' | 'tv')[];
    language?: string;
  };
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  register: (username: string, email: string, password: string) => Promise<void>;
  updateProfile: (updates: Partial<User>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Check for existing token on app load
  useEffect(() => {
    const verifyUser = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          const response = await api.get<{ user: User }>('/auth/me');
          setUser(response.data.user);
        } catch (error) {
          localStorage.removeItem('token');
        }
      }
      setIsLoading(false);
    };

    verifyUser();
  }, []);

  const login = async (username: string, password: string): Promise<void> => {
    try {
      console.log('Attempting login for username:', username);
      console.log('Sending payload:', { username, password });
      const response = await api.post<{ token: string; user: User }>('/auth/login', { username, password });
      console.log('Response received:', response);
      const { token, user: userData } = response.data;

      console.log('Login successful, received token and user data');
      localStorage.setItem('token', token);
      setUser(userData);
    } catch (error: unknown) {
      console.error('Login error:', error);
      if (isAxiosError(error)) {
        // Handle network errors (server is down, CORS, etc.)
        if (error.code === 'ERR_NETWORK' || !error.response) {
          throw new Error('Unable to connect to the server. Please check your network connection or try again later.');
        }
        // Handle server-side errors (e.g., 400, 401, 500)
        const serverError = error.response.data;
        const errorMessage = 
          serverError?.message || 
          serverError?.error || 
          (Array.isArray(serverError?.details) 
            ? serverError.details.map((d: { msg: string }) => d.msg).join('. ')
            : 'Login failed. Please check your credentials and try again.');
        throw new Error(errorMessage);
      } else {
        // Handle non-Axios errors
        throw new Error('Unexpected error occurred during login.');
      }
    }
  };

  // Helper function to check if error is AxiosError
  function isAxiosError(error: unknown): error is { isAxiosError: true; response?: any; code?: string } {
    return typeof error === 'object' && error !== null && 'isAxiosError' in error;
  }

  const register = async (username: string, email: string, password: string) => {
    try {
      console.log('Attempting registration for username:', username, 'email:', email);
      const response = await api.post<{ token: string; user: User }>('/auth/register', { username, email, password });
      const { token, user: userData } = response.data;

      if (!token || !userData) {
        console.error('Invalid registration response: missing token or user data');
        throw new Error('Invalid registration response from server');
      }

      console.log('Registration successful, received token and user data');
      localStorage.setItem('token', token);
      setUser(userData);
    } catch (error: unknown) {
      console.error('Registration error:', error);
      if (isAxiosError(error)) {
        if (error.code === 'ERR_NETWORK' || !error.response) {
          throw new Error('Unable to connect to the server. Please check your network connection or try again later.');
        }
        const serverError = error.response.data;
        const errorMessage = 
          serverError?.message || 
          serverError?.error || 
          (Array.isArray(serverError?.details) 
            ? serverError.details.map((d: { msg: string }) => d.msg).join('. ') 
            : 'Registration failed. Please try again.');
        throw new Error(errorMessage);
      }
      // Handle non-Axios errors
      console.error('Unexpected error during registration:', error);
      throw new Error('An unexpected error occurred during registration.');
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  const updateProfile = async (updates: Partial<User>) => {
    try {
      const response = await api.put<{ user: User }>('/auth/me', updates);
      setUser(response.data.user);
    } catch (error: unknown) {
      if (isAxiosError(error)) {
        const errorMessage = 
          error.response?.data?.message || 
          error.response?.data?.error || 
          'Profile update failed';
        throw new Error(errorMessage);
      }
      console.error('Unexpected error during profile update:', error);
      throw new Error('An unexpected error occurred while updating your profile.');
    }
  };

  const value: AuthContextType = {
    user,
    isAuthenticated: !!user,
    isLoading,
    login,
    logout,
    register,
    updateProfile,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
