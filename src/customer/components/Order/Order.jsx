import React, { useEffect, useState } from 'react';
import { Grid } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import OrderCard from './OrderCard';
import { getOrderHistory, cancelOrder } from '../../../State/Order/Action';

const orderStatus = [
  { label: 'On The Way', value: 'on_the_way' },
  { label: 'Delivered', value: 'delivered' },
  { label: 'Cancelled', value: 'cancelled' },
  { label: 'Returned', value: 'returned' },
];

const Order = () => {
  const dispatch = useDispatch();
  const auth = useSelector((state) => state.auth || {});
  const orderState = useSelector((state) => state.order || {});
  const hasJwt = Boolean(
    auth.jwt
    || (typeof window !== 'undefined' && window.localStorage.getItem('jwt')),
  );
  const orders = Array.isArray(orderState.orders) ? orderState.orders : [];
  const [selectedStatuses, setSelectedStatuses] = useState([]);

  const handleCancel = async (orderId) => {
    if (!window.confirm('Are you sure you want to cancel this order?')) return;
    await dispatch(cancelOrder(orderId));
  };

  const filteredOrders = selectedStatuses.length
    ? orders.filter((order) => selectedStatuses.some((filter) => {
      const status = String(order?.orderStatus || '').toUpperCase();
      return filter === 'on_the_way'
        ? ['PENDING', 'PLACED', 'CONFIRMED', 'SHIPPED', 'OUT_FOR_DELIVERY'].includes(status)
        : status === filter.toUpperCase();
    }))
    : orders;

  useEffect(() => {
    if (hasJwt) dispatch(getOrderHistory());
  }, [dispatch, hasJwt]);

  return (
    <div className="w-full px-4 sm:px-5 lg:px-10">
      {!hasJwt ? (
        <p className="mx-auto max-w-3xl rounded-lg border border-indigo-100 bg-white p-5 text-gray-700 shadow-sm sm:p-6" role="alert">
          Sign in with your ShopZosh account to view your orders.
        </p>
      ) : (
        <Grid container spacing={{ xs: 2, sm: 3 }} alignItems="flex-start">
          <Grid size={{ xs: 12, sm: 3, md: 2 }}>
            <div className="h-auto w-full bg-white p-4 shadow-lg sm:sticky sm:top-5 sm:p-5">
              <h1 className="text-lg font-bold">Filter</h1>
              <div className="mt-4">
                <h2 className="font-semibold">ORDER STATUS</h2>
                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-3 sm:flex-col sm:gap-4">
                  {orderStatus.map((option) => (
                    <div key={option.value} className="flex items-center">
                      <input
                        id={option.value}
                        value={option.value}
                        type="checkbox"
                        checked={selectedStatuses.includes(option.value)}
                        onChange={(event) => {
                          setSelectedStatuses((current) => (
                            event.target.checked
                              ? [...current, option.value]
                              : current.filter((value) => value !== option.value)
                          ));
                        }}
                        className="h-4 w-4 shrink-0 border-gray-300 text-indigo-600 focus:ring-indigo-500"
                      />
                      <label className="ml-2 text-sm text-gray-600 sm:ml-3" htmlFor={option.value}>
                        {option.label}
                      </label>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Grid>

          <Grid size={{ xs: 12, sm: 9, md: 10 }}>
            <div className="space-y-3">
              {orderState.loading && <p role="status">Loading your orders...</p>}
              {orderState.error && <p className="text-red-600" role="alert">{orderState.error}</p>}
              {!orderState.loading && !orderState.error && orders.length === 0 && (
                <p>You have no orders yet.</p>
              )}
              {!orderState.loading && !orderState.error
                && filteredOrders.length === 0 && orders.length > 0 && (
                  <p>No orders match the selected status.</p>
              )}
              {!orderState.loading && !orderState.error && filteredOrders.map((order) => (
                <OrderCard key={order.id} order={order} onCancel={handleCancel} />
              ))}
            </div>
          </Grid>
        </Grid>
      )}
    </div>
  );
};

export default Order;
