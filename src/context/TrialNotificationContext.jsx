import React, { createContext, useContext, useReducer, useEffect, useCallback, useRef } from 'react';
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
        unreadCount: action.payload.unreadCount ?? state.unreadCount,
      };
    case 'FETCH_ERROR':
      return { ...state, loading: false, error: action.payload };
    case 'SET_UNREAD_COUNT':
      return { ...state, unreadCount: action.payload };
    case 'MARK_READ':
      return {
        ...state,
        notifications: state.notifications.map((n) =>
          n.id === action.payload ? { ...n, isRead: true } : n
        ),
      };
    default:
      return state;
  }
}

export function TrialNotificationProvider({ children }) {
  const [state, dispatch] = useReducer(trialNotificationReducer, initialState);
  const countRequestRef = useRef(0);

  const fetchTrialNotifications = useCallback(async () => {
    const jwt = localStorage.getItem('jwt');
    if (!jwt) return;
    dispatch({ type: 'FETCH_START' });
    try {
      const [notifRes] = await Promise.all([
        api.get('/api/admin/try-and-buy/notifications', { headers: { Authorization: jwt } }),
      ]);
      dispatch({
        type: 'FETCH_SUCCESS',
        payload: {
          notifications: notifRes.data || [],
        },
      });
    } catch (error) {
      dispatch({ type: 'FETCH_ERROR', payload: error.message });
    }
  }, []);

  const fetchUnreadCount = useCallback(async () => {
    const jwt = localStorage.getItem('jwt');
    if (!jwt) return;
    const requestId = ++countRequestRef.current;
    try {
      const countRes = await api.get('/api/admin/try-and-buy/notifications/count', {
        headers: { Authorization: jwt },
      });
      if (requestId !== countRequestRef.current) return;
      const countValue = countRes?.data ?? 0;
      const parsedCount = typeof countValue === 'number' ? countValue : parseInt(String(countValue), 10) || 0;
      dispatch({ type: 'SET_UNREAD_COUNT', payload: parsedCount });
    } catch (error) {
      // Count fetch failed silently - notifications fetch will handle it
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
      await fetchUnreadCount();
    } catch (error) {
      // Silently fail - not critical
    }
  }, [fetchUnreadCount]);

  const count = state.unreadCount;

  const jwt = localStorage.getItem('jwt');

  useEffect(() => {
    if (!jwt) {
      dispatch({ type: 'FETCH_SUCCESS', payload: { notifications: [], unreadCount: 0 } });
      return;
    }
    fetchTrialNotifications();
    fetchUnreadCount();
    const interval = setInterval(() => {
      fetchTrialNotifications();
      fetchUnreadCount();
    }, 30000);
    return () => clearInterval(interval);
  }, [jwt, fetchTrialNotifications, fetchUnreadCount]);

  return (
    <TrialNotificationContext.Provider value={{ ...state, fetchTrialNotifications, markAsRead, count, newCount: state.unreadCount }}>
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