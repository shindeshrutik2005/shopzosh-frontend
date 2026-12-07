import { cartReducer } from './Reducer';
import { REMOVE_CART_ITEM_FAILURE } from './ActionType';
import { LOGOUT } from '../../Redux/Auth/ActionType';

test('a failed removal preserves the existing cart item and totals', () => {
  const cart = {
    cartItems: [{ id: 8, quantity: 1 }],
    totalPrice: 100,
    totalDiscountedPrice: 80,
  };
  const state = {
    cart,
    cartItems: cart.cartItems,
    loading: true,
    error: null,
  };

  const nextState = cartReducer(state, {
    type: REMOVE_CART_ITEM_FAILURE,
    payload: 'Unable to remove item.',
  });

  expect(nextState.cart).toBe(cart);
  expect(nextState.cartItems).toBe(cart.cartItems);
  expect(nextState.loading).toBe(false);
  expect(nextState.error).toBe('Unable to remove item.');
});

test('logout clears user-specific cart data', () => {
  const state = {
    cart: { id: 1, cartItems: [{ id: 8 }] },
    cartItems: [{ id: 8 }],
    loading: false,
    error: null,
  };

  expect(cartReducer(state, { type: LOGOUT })).toEqual({
    cart: null,
    cartItems: [],
    loading: false,
    error: null,
  });
});
