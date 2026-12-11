import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import { api } from '../config/apiConfig';

const TrialNotificationContext = createContext(null);

const initialState = {
  notifications: [],
  unreadCount: 0,
  loading: false,
  error: null,
};

function trialNotificationReducer(state, action) {
  switch (action.type) {
    case 'FETCH_START':
      return { ...state, loading: true, error: null };
    case 'FETCH_SUCCESS':
      return {
        ...state,
        loading: false,
        notifications: action.payload.notifications || [],
        unreadCount: action.payload.unreadCount || 0,
      };
    case 'FETCH_ERROR':
      return { ...state, loading: false, error: action.payload };
    case 'MARK_READ':
      return {
        ...state,
        notifications: state.notifications.map((n) =>
          n.id === action.payload ? { ...n, read: true } : n
        ),
        unreadCount: Math.max(0, state.unreadCount - 1),
      };
    default:
      return state;
  }
}

export function TrialNotificationProvider({ children }) {
  const [state, dispatch] = useReducer(trialNotificationReducer, initialState);

  const fetchTrialNotifications = useCallback(async () => {
    const jwt = localStorage.getItem('jwt');
    if (!jwt) return;
    dispatch({ type: 'FETCH_START' });
    try {
      const [notifRes, countRes] = await Promise.all([
        api.get('/api/admin/try-and-buy/notifications', { headers: { Authorization: jwt } }),
        api.get('/api/admin/try-and-buy/notifications/count', { headers: { Authorization: jwt } }),
      ]);
      dispatch({
        type: 'FETCH_SUCCESS',
        payload: {
          notifications: notifRes.data || [],
          unreadCount: countRes.data || 0,
        },
      });
    } catch (error) {
      dispatch({ type: 'FETCH_ERROR', payload: error.message });
    }
  }, []);

  const markAsRead = useCallback(async (notificationId) => {
    const jwt = localStorage.getItem('jwt');
    if (!jwt) return;
    try {
      await api.post(`/api/admin/try-and-buy/notifications/${notificationId}/read`, {}, {
        headers: { Authorization: jwt },
      });
      dispatch({ type: 'MARK_READ', payload: notificationId });
    } catch (error) {
      // Silently fail - not critical
    }
  }, []);

  const count = state.unreadCount;

  useEffect(() => {
    fetchTrialNotifications();
    const interval = setInterval(fetchTrialNotifications, 30000);
    return () => clearInterval(interval);
  }, [fetchTrialNotifications]);

  return (
    <TrialNotificationContext.Provider value={{ ...state, fetchTrialNotifications, markAsRead, count }}>
      {children}
    </TrialNotificationContext.Provider>
  );
}

export function useTrialNotification() {
  const context = useContext(TrialNotificationContext);
  if (!context) {
    throw new Error('useTrialNotification must be used within a TrialNotificationProvider');
  }
  return context;
}