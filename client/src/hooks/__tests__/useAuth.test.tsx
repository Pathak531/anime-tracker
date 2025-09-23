import React from 'react';
import { renderHook, act } from '@testing-library/react-hooks';
import { AuthProvider, useAuth } from '../useAuth';
import api from '../../utils/api';

jest.mock('../../utils/api');

describe('useAuth hook', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    localStorage.clear();
  });

  test('login success sets user and token', async () => {
    const userData = { id: '1', username: 'testuser' };
    const token = 'fake-token';
    (api.post as jest.Mock).mockResolvedValue({ data: { user: userData, token } });

    const wrapper = ({ children }: { children: React.ReactNode }) => <AuthProvider>{children}</AuthProvider>;
    const { result } = renderHook(() => useAuth(), { wrapper });

    await act(async () => {
      await result.current.login('testuser', 'password');
    });

    expect(localStorage.getItem('token')).toBe(token);
    expect(result.current.user).toEqual(userData);
    expect(result.current.isAuthenticated).toBe(true);
  });

  test('login failure throws error', async () => {
    (api.post as jest.Mock).mockRejectedValue({ isAxiosError: true, response: { data: { message: 'Invalid credentials' } } });

    const wrapper = ({ children }: { children: React.ReactNode }) => <AuthProvider>{children}</AuthProvider>;
    const { result } = renderHook(() => useAuth(), { wrapper });

    await expect(act(async () => {
      await result.current.login('testuser', 'wrongpassword');
    })).rejects.toThrow('Invalid credentials');
  });

  test('logout clears user and token', async () => {
    const userData = { id: '1', username: 'testuser' };
    const token = 'fake-token';
    (api.post as jest.Mock).mockResolvedValue({ data: { user: userData, token } });

    const wrapper = ({ children }: { children: React.ReactNode }) => <AuthProvider>{children}</AuthProvider>;
    const { result } = renderHook(() => useAuth(), { wrapper });

    await act(async () => {
      await result.current.login('testuser', 'password');
    });

    act(() => {
      result.current.logout();
    });

    expect(localStorage.getItem('token')).toBeNull();
    expect(result.current.user).toBeNull();
    expect(result.current.isAuthenticated).toBe(false);
  });
});
