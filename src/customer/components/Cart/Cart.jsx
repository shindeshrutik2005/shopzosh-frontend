import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import CartItem from './CartItem';
import { getCart } from '../../../State/Cart/Action';

const formatCurrency = (value) => {
  const amount = Number(value);
  return Number.isFinite(amount) ? `₹${amount.toLocaleString('en-IN')}` : '—';
};

export default function Cart() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const cartState = useSelector((state) => state.cart || {});
  const authState = useSelector((state) => state.auth || {});
  const hasJwt = Boolean(
    authState.jwt
    || (typeof window !== 'undefined' && window.localStorage.getItem('jwt')),
  );
  const cart = cartState.cart;
  const cartItems = Array.isArray(cartState.cartItems) ? cartState.cartItems : [];
  const itemCount = Number.isFinite(Number(cart?.totalItem))
    ? Number(cart.totalItem)
    : cartItems.reduce((sum, item) => sum + (Number(item?.quantity) || 0), 0);

  useEffect(() => {
    if (hasJwt) dispatch(getCart());
  }, [dispatch, hasJwt, authState.jwt]);

  if (!hasJwt) {
    return (
      <main className="mx-auto max-w-4xl px-6 py-20 text-center">
        <h1 className="text-3xl font-bold">Sign in to view your cart</h1>
        <p className="mt-3 text-gray-600">
          Cart access requires an authenticated ShopZosh account.
        </p>
        <button type="button" onClick={() => navigate('/')} className="mt-6 rounded-md bg-indigo-600 px-6 py-3 font-semibold text-white">
          Continue Shopping
        </button>
      </main>
    );
  }

  if (cartState.loading && !cart) {
    return <main className="px-6 py-20 text-center" role="status">Loading your cart...</main>;
  }

  if (cartState.error && !cart) {
    return (
      <main className="mx-auto max-w-4xl px-6 py-20 text-center">
        <h1 className="text-2xl font-bold">Unable to load your cart</h1>
        <p role="alert" className="mt-3 text-red-600">{cartState.error}</p>
        <button type="button" onClick={() => dispatch(getCart())} className="mt-6 rounded-md bg-indigo-600 px-6 py-3 font-semibold text-white">
          Try Again
        </button>
      </main>
    );
  }

  if (cartItems.length === 0) {
    return (
      <main className="mx-auto max-w-4xl px-6 py-20 text-center">
        {cartState.error && <p role="alert" className="mb-4 text-sm text-red-600">{cartState.error}</p>}
        <h1 className="text-3xl font-bold">Your cart is empty</h1>
        <button type="button" onClick={() => navigate('/men/clothing/mens_shirt')} className="mt-6 rounded-md bg-indigo-600 px-6 py-3 font-semibold text-white">
          Continue Shopping
        </button>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-[1280px] px-4 pb-16 sm:px-6 lg:px-8">
      <h1 className="py-8 text-3xl font-bold">Shopping Cart</h1>
      {cartState.error && <p role="alert" className="mb-4 text-sm text-red-600">{cartState.error}</p>}
      {cartState.loading && <p role="status" className="mb-4 text-sm text-gray-600">Updating cart...</p>}
      <div className="lg:grid lg:grid-cols-3 lg:gap-8">
        <div className="col-span-2 space-y-4">
          {cartItems.map((item) => <CartItem key={item.id} item={item} />)}
        </div>
        <aside className="mt-6 h-fit rounded-md border p-5 shadow-md lg:mt-0">
          <p className="pb-4 text-sm font-bold uppercase opacity-60">Price Details</p>
          <div className="space-y-5 text-sm font-semibold">
            <div className="flex justify-between"><span>Price ({itemCount} items)</span><span>{formatCurrency(cart?.totalPrice)}</span></div>
            <div className="flex justify-between text-green-600"><span>Discount</span><span>−{formatCurrency(cart?.discounte)}</span></div>
            <div className="flex justify-between"><span>Delivery Charges</span><span className="text-green-600">Free</span></div>
            <hr />
            <div className="flex justify-between font-bold"><span>Total Amount</span><span className="text-green-600">{formatCurrency(cart?.totalDiscountedPrice)}</span></div>
          </div>
          <button type="button" onClick={() => navigate('/checkout?step=1')} className="mt-5 w-full rounded-md bg-indigo-600 px-4 py-3 text-sm font-bold text-white">
            Proceed to Checkout
          </button>
          <button type="button" onClick={() => navigate(-1)} className="mt-3 w-full py-2 text-sm font-semibold text-indigo-600">
            Continue Shopping
          </button>
        </aside>
      </div>
    </main>
  );
}
