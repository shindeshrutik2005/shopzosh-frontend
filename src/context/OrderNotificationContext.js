import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { api } from '../config/apiConfig';
import { useOrderNotifications } from '../hooks/useOrderNotifications';

const OrderNotificationContext = createContext(null);

export function OrderNotificationProvider({ children }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showOnlyNew, setShowOnlyNew] = useState(false);
  const {
    initialized,
    initializeBaseline,
    markAsViewed,
    isNew,
    getNewCount,
  } = useOrderNotifications();

  const fetchOrders = useCallback(async () => {
    try {
      const res = await api.get('/api/orders/admin');
      const data = res.data;
      const ordersArray = Array.isArray(data) ? data : (data?.content || []);
      // Only include non-cancelled orders for notifications
      const eligibleOrders = ordersArray.filter(o => o.orderStatus !== 'CANCELLED');
      // Sort by creation date descending (newest first)
      const sortedOrders = [...eligibleOrders].sort((a, b) => {
        const dateA = a.createAt ? new Date(a.createAt).getTime() : (a.orderDate ? new Date(a.orderDate).getTime() : 0);
        const dateB = b.createAt ? new Date(b.createAt).getTime() : (b.orderDate ? new Date(b.orderDate).getTime() : 0);
        return dateB - dateA;
      });
      setOrders(sortedOrders);
      
      if (initialized) {
        initializeBaseline(sortedOrders.map(o => String(o.id)).filter(Boolean));
      }
    } catch (e) {
      console.warn('Failed to fetch orders for notifications:', e);
    } finally {
      setLoading(false);
    }
  }, [initialized, initializeBaseline]);

  useEffect(() => {
    if (initialized) {
      fetchOrders();
      const interval = setInterval(fetchOrders, 30000);
      return () => clearInterval(interval);
    }
  }, [initialized, fetchOrders]);

  const orderIds = orders.map(o => String(o.id)).filter(Boolean);
  const newCount = getNewCount(orderIds);

  const toggleNewFilter = useCallback(() => {
    setShowOnlyNew(prev => !prev);
  }, []);

  return (
    <OrderNotificationContext.Provider value={{
      orders,
      orderIds,
      loading,
      newCount,
      isNew,
      markAsViewed,
      initialized,
      showOnlyNew,
      toggleNewFilter,
    }}>
      {children}
    </OrderNotificationContext.Provider>
  );
}

export function useOrderNotification() {
  const context = useContext(OrderNotificationContext);
  if (!context) {
    throw new Error('useOrderNotification must be used within OrderNotificationProvider');
  }
  return context;
}