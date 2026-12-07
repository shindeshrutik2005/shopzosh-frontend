import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useLocation } from 'react-router-dom';
import AddressCard from '../AddressCard/AddressCard';
import CartItem from '../Cart/CartItem';
import { getCart } from '../../../State/Cart/Action';
import { getOrderById } from '../../../State/Order/Action';
import { createPayment } from '../../../State/Payment/Action';

const formatCurrency = (value) => {
  const amount = Number(value);
  return Number.isFinite(amount) ? `₹${amount.toLocaleString('en-IN')}` : '—';
};

export default function OrderSummary() {
  const dispatch = useDispatch();
  const location = useLocation();
  const orderId = new URLSearchParams(location.search).get('order_id');
  const cartState = useSelector((state) => state.cart || {});
  const orderState = useSelector((state) => state.order || {});
  const paymentState = useSelector((state) => state.payment || {});
  const authState = useSelector((state) => state.auth || {});
  const hasJwt = Boolean(
    authState.jwt
    || (typeof window !== 'undefined' && window.localStorage.getItem('jwt')),
  );
  const cart = cartState.cart;
  const cartItems = Array.isArray(cartState.cartItems) ? cartState.cartItems : [];

  useEffect(() => {
    if (hasJwt && orderId) {
      dispatch(getOrderById(orderId));
    } else if (hasJwt && !cart) {
      dispatch(getCart());
    }
  }, [cart, dispatch, hasJwt, orderId]);

  if (orderId) {
    const order = orderState.order;
    const orderMatchesRoute = order
      && String(order.id) === String(orderId);
    const orderItems = Array.isArray(order?.orderItems) ? order.orderItems : [];

    return (
      <div>
        {!hasJwt && <p role="alert" className="text-red-600">Sign in with a backend-authenticated account to view this order.</p>}
        {hasJwt && orderState.loading && <p role="status">Loading your order...</p>}
        {hasJwt && orderState.error && <p role="alert" className="text-red-600">{orderState.error}</p>}
        {hasJwt && !orderState.loading && !orderState.error && !orderMatchesRoute && (
          <p role="alert">This order could not be found.</p>
        )}
        {hasJwt && orderMatchesRoute && !orderState.loading && !orderState.error && (
          <>
            <div className="mt-6 lg:grid lg:grid-cols-5 lg:gap-6">
              <div className="lg:col-span-3 space-y-6">
                <div className="rounded-md border p-5 shadow-lg">
                  <h2 className="mb-3 font-semibold">Delivery Address</h2>
                  <AddressCard address={order.shippingAddress} />
                  <p className="mt-3 text-sm text-gray-500">Order #{order.orderId || order.id}</p>
                  <p className="mt-1 text-sm text-gray-600">
                    Payment status: {order.paymentDetails?.status || 'PENDING'}
                    {order.paymentDetails?.paymentMethod
                      ? ` · ${order.paymentDetails.paymentMethod}`
                      : ''}
                  </p>
                </div>
                {orderItems.length
                  ? orderItems.map((item) => <CartItem key={item.id} item={item} readOnly />)
                  : <p className="text-sm text-gray-600">This order has no items.</p>}
              </div>
              <aside className="lg:col-span-2 h-fit rounded-md border p-5 shadow-md lg:mt-0">
                <p className="pb-4 text-sm font-bold uppercase opacity-60">Price Details</p>
                <div className="space-y-5 text-sm font-semibold">
                  <div className="flex justify-between"><span>Original Price</span><span>{formatCurrency(order.totalPrice)}</span></div>
                  <div className="flex justify-between text-green-600"><span>Discount</span><span>−{formatCurrency(order.discounte)}</span></div>
                  <hr />
                  <div className="flex justify-between font-bold"><span>Total Amount</span><span className="text-green-600">{formatCurrency(order.totalDiscountedPrice)}</span></div>
                </div>
                {paymentState.error && (
                  <p className="mt-4 text-sm text-red-600" role="alert">
                    {paymentState.error}
                  </p>
                )}
                <button
                  type="button"
                  disabled={paymentState.loading
                    || order.orderStatus === 'CANCELLED'
                    || order.orderStatus !== 'PENDING'
                    || ['PAID', 'COMPLETED', 'SUCCESS'].includes(
                      String(order.paymentDetails?.status || '').toUpperCase(),
                    )}
                  onClick={() => dispatch(createPayment({ orderId: order.id }))}
                  className="mt-5 w-full rounded-md bg-indigo-600 px-4 py-3 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {paymentState.loading ? 'Preparing secure payment...' : 'Continue to Secure Payment'}
                </button>
              </aside>
            </div>
          </>
        )}
      </div>
    );
  }

  return (
    <div>
      <div className="mt-6 lg:grid lg:grid-cols-5 lg:gap-6">
        <div className="lg:col-span-3 space-y-6">
          <div className="rounded-md border p-5 shadow-lg">
            <AddressCard />
          </div>
          <div className="space-y-4">
            {!hasJwt && <p role="alert" className="text-red-600">Sign in to view your account cart.</p>}
            {cartState.loading && <p role="status">Loading your cart...</p>}
            {cartState.error && <p role="alert" className="text-red-600">{cartState.error}</p>}
            {!cartState.loading && !cartState.error && cartItems.length === 0 && hasJwt && (
              <p className="text-sm text-gray-600">Your cart is empty.</p>
            )}
            {cartItems.map((item) => <CartItem key={item.id} item={item} />)}
          </div>
        </div>
        <aside className="lg:col-span-2 h-fit rounded-md border p-5 shadow-md lg:mt-0">
          <p className="pb-4 text-sm font-bold uppercase opacity-60">Price Details</p>
          <div className="space-y-5 text-sm font-semibold">
            <div className="flex justify-between"><span>Original Price</span><span>{formatCurrency(cart?.totalPrice)}</span></div>
            <div className="flex justify-between text-green-600"><span>Discount</span><span>−{formatCurrency(cart?.discounte)}</span></div>
            <hr />
            <div className="flex justify-between font-bold"><span>Total Amount</span><span className="text-green-600">{formatCurrency(cart?.totalDiscountedPrice)}</span></div>
          </div>
          <button type="button" disabled className="mt-5 w-full cursor-not-allowed rounded-md bg-indigo-600 px-4 py-3 text-sm font-bold text-white opacity-50">
            Create an order before payment
          </button>
        </aside>
      </div>
    </div>
  );
}
