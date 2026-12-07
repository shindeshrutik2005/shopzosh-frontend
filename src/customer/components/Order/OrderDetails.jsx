import React, { useEffect, useState } from 'react';
import StarBorderIcon from '@mui/icons-material/StarBorder';
import { deepPurple } from '@mui/material/colors';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import AddressCard from '../AddressCard/AddressCard';
import OrderTracker from './OrderTracker';
import { getOrderById, cancelOrder } from '../../../State/Order/Action';
import { getProductImageUrl, PRODUCT_IMAGE_FALLBACK } from '../../../utils/productImage';

const formatCurrency = (value) => {
  const amount = Number(value);
  return Number.isFinite(amount) ? `₹${amount.toLocaleString('en-IN')}` : '—';
};

const canCancelStatus = (status) => ['PENDING', 'PLACED', 'CONFIRMED'].includes(status);

const OrderDetails = () => {
  const { orderId } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const auth = useSelector((state) => state.auth || {});
  const orderState = useSelector((state) => state.order || {});
  const hasJwt = Boolean(
    auth.jwt
    || (typeof window !== 'undefined' && window.localStorage.getItem('jwt')),
  );
  const order = orderState.order
    && String(orderState.order.id) === String(orderId)
    ? orderState.order
    : null;
  const items = Array.isArray(order?.orderItems) ? order.orderItems : [];
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);

  useEffect(() => {
    if (hasJwt && orderId) dispatch(getOrderById(orderId));
  }, [dispatch, hasJwt, orderId]);

  const handleCancelClick = () => {
    setShowCancelConfirm(true);
  };

  const handleConfirmCancel = async () => {
    setShowCancelConfirm(false);
    await dispatch(cancelOrder(orderId));
  };

  if (!hasJwt) {
    return <p className="px-5 py-10 text-red-600" role="alert">Sign in with a backend-authenticated account to view this order.</p>;
  }
  if (orderState.loading) {
    return <p className="px-5 py-10" role="status">Loading your order...</p>;
  }
  if (orderState.error) {
    return <p className="px-5 py-10 text-red-600" role="alert">{orderState.error}</p>;
  }
  if (!order) {
    return <p className="px-5 py-10" role="alert">This order could not be found.</p>;
  }

  const status = order.orderStatus || 'PENDING';
  const isCancelled = status === 'CANCELLED';
  const canCancel = canCancelStatus(status);

  return (
    <div className="px-5 pb-10 lg:px-20">
      <div className="mb-6">
        <h1 className="text-xl font-bold text-gray-900">Delivery Address</h1>
        <AddressCard address={order.shippingAddress} />
        <div className="mt-4 flex flex-wrap items-center gap-4 text-sm">
          <p className="text-gray-500">Order <span className="font-medium text-gray-900">#{order.orderId || order.id}</span></p>
          <p className="text-gray-500">Status: <span className="font-medium text-gray-900">{status}</span></p>
          <p className="text-gray-500">
            Payment: <span className="font-medium text-gray-900">{order.paymentDetails?.status || 'PENDING'}</span>
            {order.paymentDetails?.paymentMethod ? ` · {order.paymentDetails.paymentMethod}` : ''}
          </p>
        </div>
      </div>

      <div className="mb-8">
        <OrderTracker order={order} statusHistory={order?.statusHistory} />
      </div>

      {isCancelled && (
        <div className="mb-8 p-4 bg-red-50 border border-red-200 rounded-lg text-center">
          <p className="font-semibold text-red-700">This order was cancelled.</p>
          {order.cancelledAt && (
            <p className="mt-1 text-sm text-red-600">Cancelled on {new Date(order.cancelledAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
          )}
        </div>
      )}

      {canCancel && !isCancelled && (
        <div className="mb-8 p-4 bg-amber-50 border border-amber-200 rounded-lg flex items-center justify-between">
          <p className="text-amber-800">This order can be cancelled before it ships.</p>
          <button
            type="button"
            onClick={handleCancelClick}
            className="px-4 py-2 text-sm font-medium text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg border border-red-200 transition-colors"
          >
            Cancel Order
          </button>
        </div>
      )}

      <div className="space-y-4">
        {items.length ? items.map((item) => {
          const product = item?.product || {};
          const image = getProductImageUrl(product.imageUrl);

          return (
            <div
              key={item.id}
              className="flex w-full items-center justify-between rounded-md border p-5 shadow-xl"
            >
              <div className="flex items-center space-x-4">
                <img
                  className="h-[5rem] w-[5rem] object-cover object-top"
                  src={image}
                  alt={product.title || 'Product image'}
                  onError={(event) => {
                    event.currentTarget.onerror = null;
                    event.currentTarget.src = PRODUCT_IMAGE_FALLBACK;
                  }}
                />
                <div className="ml-5 space-y-2">
                  <p className="font-semibold">{product.title || 'Product name unavailable'}</p>
                  <p className="space-x-5 text-xs font-semibold opacity-50">
                    <span>Color: {product.color || 'Not specified'}</span>
                    <span>Size: {item.size || 'Not specified'}</span>
                  </p>
                  <p>Seller: {product.brand || 'Not specified'}</p>
                  <p>{formatCurrency(item.discountedPrice ?? product.discountedPrice)} · Qty {item.quantity ?? '—'}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => navigate(`/product/${encodeURIComponent(product.id)}#reviews`)}
                disabled={!/^\d+$/.test(String(product.id ?? ''))}
                className="flex items-center font-semibold disabled:cursor-not-allowed disabled:opacity-50"
                style={{ color: deepPurple[500] }}
                aria-label={`Rate and review ${product.title || 'this product'}`}
              >
                <StarBorderIcon sx={{ fontSize: '2rem' }} className="px-2" />
                <span>Rate &amp; Review Product</span>
              </button>
            </div>
          );
        }) : <p className="text-gray-500">This order has no items.</p>}
      </div>

      {showCancelConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md bg-white rounded-xl shadow-xl p-6">
            <h2 className="text-lg font-semibold text-gray-900">Cancel Order</h2>
            <p className="mt-2 text-sm text-gray-600">Are you sure you want to cancel this order?</p>
            <p className="mt-1 text-xs text-gray-500">This action cannot be undone.</p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowCancelConfirm(false)}
                className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg border border-gray-300 transition-colors"
              >
                No, Keep Order
              </button>
              <button
                type="button"
                onClick={handleConfirmCancel}
                disabled={orderState.cancelLoading}
                className="px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors disabled:opacity-50"
              >
                {orderState.cancelLoading ? 'Cancelling...' : 'Yes, Cancel Order'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderDetails;