import React, { createContext, useContext, useReducer, useCallback } from 'react';
import { useIdleTimer } from '../hooks/useIdleTimer';
import { authService } from '../services/authService';

// ─── Context ────────────────────────────────────────────────────────────────

const AuthContext = createContext(null);

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

// ─── State & Reducer ────────────────────────────────────────────────────────

const initialState = {
  user: null,
  accessToken: null,
  role: null,
  isAuthenticated: false,
  isLoading: false,
};

function authReducer(state, action) {
  switch (action.type) {
    case 'LOGIN':
      return {
        ...state,
        user: action.payload.user,
        accessToken: action.payload.accessToken,
        role: action.payload.user.role,
        isAuthenticated: true,
        isLoading: false,
      };

    case 'LOGOUT':
      return {
        ...initialState,
        isLoading: false,
      };

    case 'SET_USER':
      return {
        ...state,
        user: action.payload,
        role: action.payload.role,
      };

    case 'SET_LOADING':
      return {
        ...state,
        isLoading: action.payload,
      };

    case 'RESTORE_SESSION':
      return {
        ...state,
        user: action.payload.user,
        accessToken: action.payload.accessToken,
        role: action.payload.user.role,
        isAuthenticated: true,
        isLoading: false,
      };

    default:
      return state;
  }
}

// ─── Provider ───────────────────────────────────────────────────────────────

export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(authReducer, initialState);

  const handleIdleLogout = useCallback(async () => {
    // Attempt to revoke the refresh token server-side before logging out
    const refreshToken = localStorage.getItem('refreshToken');
    if (refreshToken) {
      try {
        await authService.logout({ refreshToken });
      } catch {
        // Swallow error — user is being logged out regardless
      }
    }

    dispatch({ type: 'LOGOUT' });
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
  }, [dispatch]);

  const idleTimer = useIdleTimer({
    timeout: 30 * 60 * 1000, // 30 minutes
    onIdle: handleIdleLogout,
    enabled: state.isAuthenticated,
  });

  const value = {
    ...state,
    idleWarning: idleTimer.showWarning,
    isIdle: idleTimer.isIdle,
    lastActivity: idleTimer.lastActivity,
    resetIdleTimer: idleTimer.resetTimer,

    // Action dispatchers
    login: (payload) => dispatch({ type: 'LOGIN', payload }),
    logout: () => dispatch({ type: 'LOGOUT' }),
    setUser: (user) => dispatch({ type: 'SET_USER', payload: user }),
    restoreSession: (payload) =>
      dispatch({ type: 'RESTORE_SESSION', payload: payload }),
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
