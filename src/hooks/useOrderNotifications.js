import { useState, useEffect, useCallback } from 'react';

const STORAGE_KEY_PREFIX = 'shopzosh_admin_new_orders_';

function getAdminKey() {
  if (typeof window === 'undefined') return null;
  const jwt = window.localStorage.getItem('jwt');
  if (!jwt) return null;
  try {
    const payload = JSON.parse(atob(jwt.split('.')[1]));
    return payload.email || 'admin';
  } catch {
    return 'admin';
  }
}

function getStorageKey() {
  const adminKey = getAdminKey();
  return adminKey ? `${STORAGE_KEY_PREFIX}${adminKey}` : null;
}

export function useOrderNotifications() {
  const [viewedOrderIds, setViewedOrderIds] = useState(new Set());
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    const key = getStorageKey();
    if (key) {
      try {
        const stored = window.localStorage.getItem(key);
        if (stored) {
          const parsed = JSON.parse(stored);
          // Ensure all IDs are strings
          const viewedIds = new Set((parsed.viewedOrderIds || []).map(String));
          setViewedOrderIds(viewedIds);
        }
      } catch (e) {
        console.warn('Failed to parse order notifications storage:', e);
      }
    }
    setInitialized(true);
  }, []);

  const saveViewedOrders = useCallback((newViewedSet) => {
    const key = getStorageKey();
    if (key) {
      try {
        // Store as strings
        const stringArray = Array.from(newViewedSet).map(String);
        window.localStorage.setItem(key, JSON.stringify({ viewedOrderIds: stringArray }));
      } catch (e) {
        console.warn('Failed to save order notifications storage:', e);
      }
    }
  }, []);

  const initializeBaseline = useCallback((currentOrderIds) => {
    if (!initialized) return;
    const key = getStorageKey();
    if (!key) return;

    try {
      const stored = window.localStorage.getItem(key);
      if (!stored) {
        // Store baseline as strings
        const stringIds = currentOrderIds.map(String);
        saveViewedOrders(new Set(stringIds));
        setViewedOrderIds(new Set(stringIds));
      }
    } catch (e) {
      console.warn('Failed to initialize baseline:', e);
    }
  }, [initialized, saveViewedOrders]);

  const markAsViewed = useCallback((orderId) => {
    const idStr = String(orderId);
    setViewedOrderIds((prev) => {
      const newSet = new Set(prev);
      newSet.add(idStr);
      saveViewedOrders(newSet);
      return newSet;
    });
  }, [saveViewedOrders]);

  const isNew = useCallback((orderId) => {
    if (!initialized) return false;
    return !viewedOrderIds.has(String(orderId));
  }, [initialized, viewedOrderIds]);

  const getNewCount = useCallback((orderIds) => {
    if (!initialized) return 0;
    return orderIds.filter((id) => !viewedOrderIds.has(String(id))).length;
  }, [initialized, viewedOrderIds]);

  return {
    initialized,
    viewedOrderIds,
    initializeBaseline,
    markAsViewed,
    isNew,
    getNewCount,
  };
}