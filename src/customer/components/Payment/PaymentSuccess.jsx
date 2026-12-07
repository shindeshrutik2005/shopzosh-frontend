import React, { useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useLocation, useParams } from 'react-router-dom';
import AddressCard from '../AddressCard/AddressCard';
import CartItem from '../Cart/CartItem';
import OrderTraker from '../Order/OrderTraker';
import { getOrderById } from '../../../State/Order/Action';
import { updatePayment } from '../../../State/Payment/Action';

const formatCurrency = (value) => {
  const amount = Number(value);
  return Number.isFinite(amount) ? `₹${amount.toLocaleString('en-IN')}` : '—';
};

const PaymentSuccess = () => {
  const { orderId } = useParams();
  const location = useLocation();
  const dispatch = useDispatch();
  const auth = useSelector((state) => state.auth || {});
  const orderState = useSelector((state) => state.order || {});
  const paymentState = useSelector((state) => state.payment || {});
  const hasJwt = Boolean(
    auth.jwt
    || (typeof window !== 'undefined' && window.localStorage.getItem('jwt')),
  );
  const query = new URLSearchParams(location.search);
  const paymentId = query.get('razorpay_payment_id') || '';
  const paymentLinkId = query.get('razorpay_payment_link_id') || '';
  const referenceId = query.get('razorpay_payment_link_reference_id') || '';
  const paymentLinkStatus = query.get('razorpay_payment_link_status') || '';
  const signature = query.get('razorpay_signature') || '';
  const hasCallback = Boolean(
    paymentId && paymentLinkId && referenceId && paymentLinkStatus && signature,
  );
  const callbackKey = [
    orderId,
    paymentId,
    paymentLinkId,
    referenceId,
    paymentLinkStatus,
    signature,
  ].join('|');
  const requestedVerification = useRef('');
  const requestedOrder = useRef('');
  const order = orderState.order
    && String(orderState.order.id) === String(orderId)
    ? orderState.order
    : null;
  const items = Array.isArray(order?.orderItems) ? order.orderItems : [];
  const verification = paymentState.verification;
  const hasVerificationForOrder = verification
    && String(verification.orderId) === String(orderId);
  const isVerified = hasVerificationForOrder && verification.success === true;

  useEffect(() => {
    if (!hasJwt || !orderId || requestedOrder.current === orderId) return;
    requestedOrder.current = orderId;
    dispatch(getOrderById(orderId));
  }, [dispatch, hasJwt, orderId]);

  useEffect(() => {
    if (!hasJwt || !orderId || !hasCallback
      || requestedVerification.current === callbackKey) {
      return;
    }

    requestedVerification.current = callbackKey;
    dispatch(updatePayment({
      orderId,
      paymentId,
      paymentLinkId,
      referenceId,
      paymentLinkStatus,
      signature,
    }));
  }, [
    callbackKey,
    dispatch,
    hasCallback,
    hasJwt,
    orderId,
    paymentId,
    paymentLinkId,
    paymentLinkStatus,
    referenceId,
    signature,
  ]);

  if (!hasJwt) {
    return (
      <main className="mx-auto max-w-4xl px-5 py-10">
        <p className="text-red-600" role="alert">
          Sign in with a backend-authenticated account to verify this payment.
        </p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-5xl px-5 py-10">
      <h1 className="mb-6 text-2xl font-bold">Payment status</h1>
      {isVerified && (
        <div className="mb-6 rounded-lg border border-green-200 bg-green-50 p-4">
          <h2 className="text-xl font-bold text-green-800 mb-1">Order Placed Successfully!</h2>
          <p className="text-sm text-green-700">Congratulation Your Order Get Placed</p>
        </div>
      )}
      {paymentState.loading && (
        <p className="mb-4" role="status">Verifying the payment with the server...</p>
      )}
      {!hasCallback && (
        <p className="mb-4 text-amber-700" role="status">
          Razorpay did not return a complete signed callback. Payment is not confirmed.
        </p>
      )}
      {paymentState.error && (
        <p className="mb-4 text-red-600" role="alert">{paymentState.error}</p>
      )}
      {!paymentState.loading && hasVerificationForOrder && (
        <p
          className={`mb-4 ${isVerified ? 'text-green-700' : 'text-amber-700'}`}
          role={isVerified ? 'status' : 'alert'}
        >
          {verification.message || (isVerified
            ? 'Payment verified.'
            : `Payment status: ${verification.paymentStatus || 'unconfirmed'}.`)}
        </p>
      )}
      {!orderState.loading && orderState.error && (
        <p className="mb-4 text-red-600" role="alert">{orderState.error}</p>
      )}
      {orderState.loading && <p className="mb-4" role="status">Loading order details...</p>}
      {order && (
        <>
          <section className="mb-6 rounded-md border p-5 shadow-sm">
            <h2 className="mb-3 font-semibold">Delivery address</h2>
            <AddressCard address={order.shippingAddress} />
            <p className="mt-3 text-sm text-gray-600">
              Order #{order.orderId || order.id} · Status: {order.orderStatus || 'Unavailable'}
            </p>
            <p className="mt-1 text-sm text-gray-600">
              Payment: {order.paymentDetails?.status || 'PENDING'}
              {order.paymentDetails?.paymentMethod
                ? ` · ${order.paymentDetails.paymentMethod}`
                : ''}
            </p>
          </section>
          {isVerified && order.orderStatus === 'PLACED' && (
            <div className="my-10">
              <OrderTraker activeStep={0} />
            </div>
          )}
          <div className="space-y-4">
            {items.length
              ? items.map((item) => <CartItem key={item.id} item={item} readOnly />)
              : <p>This order has no items.</p>}
          </div>
          <aside className="mt-6 ml-auto max-w-md rounded-md border p-5">
            <h2 className="mb-4 text-sm font-bold uppercase opacity-60">Order total</h2>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span>Original price</span><span>{formatCurrency(order.totalPrice)}</span>
              </div>
              <div className="flex justify-between text-green-600">
                <span>Discount</span><span>−{formatCurrency(order.discounte)}</span>
              </div>
              <hr />
              <div className="flex justify-between font-bold">
                <span>{isVerified ? 'Paid amount' : 'Order amount'}</span>
                <span>{formatCurrency(order.totalDiscountedPrice)}</span>
              </div>
            </div>
          </aside>
        </>
      )}
      {!orderState.loading && !orderState.error && !order && (
        <p role="alert">Order details are unavailable for this order ID.</p>
      )}
    </main>
  );
};

export default PaymentSuccess;
