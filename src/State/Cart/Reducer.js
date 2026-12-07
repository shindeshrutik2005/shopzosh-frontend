import {
  ADD_ITEM_TO_CART_FAILURE,
  ADD_ITEM_TO_CART_REQUEST,
  ADD_ITEM_TO_CART_SUCCESS,
  GET_CART_FAILURE,
  GET_CART_REQUEST,
  GET_CART_SUCCESS,
  REMOVE_CART_ITEM_FAILURE,
  REMOVE_CART_ITEM_REQUEST,
  REMOVE_CART_ITEM_SUCCESS,
  UPDATE_CART_ITEM_FAILURE,
  UPDATE_CART_ITEM_REQUEST,
  UPDATE_CART_ITEM_SUCCESS,
} from './ActionType';
import { LOGOUT } from '../../Redux/Auth/ActionType';

const initialState = {
  cart: null,
  loading: false,
  error: null,
  cartItems: [],
};

const getCartItemId = (payload) => {
  if (payload === null || payload === undefined) return null;
  if (typeof payload !== 'object') return payload;
  if (payload.cartItemId !== undefined && payload.cartItemId !== null) {
    return payload.cartItemId;
  }
  return payload.id === undefined ? null : payload.id;
};

const setCartItems = (state, cartItems) => ({
  ...state,
  cartItems,
  cart: state.cart ? { ...state.cart, cartItems } : state.cart,
});

export const cartReducer = (state = initialState, action) => {
  switch (action.type) {
    case LOGOUT:
      return initialState;
    case ADD_ITEM_TO_CART_REQUEST:
    case GET_CART_REQUEST:
    case REMOVE_CART_ITEM_REQUEST:
    case UPDATE_CART_ITEM_REQUEST:
      return { ...state, loading: true, error: null };
    case ADD_ITEM_TO_CART_SUCCESS: {
      const { payload } = action;
      if (payload && Array.isArray(payload.cartItems)) {
        return {
          ...state,
          cart: payload,
          cartItems: payload.cartItems,
          loading: false,
          error: null,
        };
      }

      const addedItems = Array.isArray(payload)
        ? payload
        : payload && typeof payload === 'object' && payload.id !== undefined
          ? [payload]
          : [];

      return {
        ...setCartItems(state, [...state.cartItems, ...addedItems]),
        loading: false,
        error: null,
      };
    }
    case GET_CART_SUCCESS: {
      const cart = action.payload;
      const cartItems = cart && Array.isArray(cart.cartItems) ? cart.cartItems : [];
      return {
        ...state,
        cart,
        cartItems,
        loading: false,
        error: null,
      };
    }
    case REMOVE_CART_ITEM_SUCCESS: {
      const cartItemId = (action.meta && action.meta.cartItemId)
        ?? getCartItemId(action.payload);
      const cartItems = cartItemId === null || cartItemId === undefined
        ? state.cartItems
        : state.cartItems.filter((item) => String(item.id) !== String(cartItemId));
      return {
        ...setCartItems(state, cartItems),
        loading: false,
        error: null,
      };
    }
    case UPDATE_CART_ITEM_SUCCESS: {
      const updatedItem = action.payload && action.payload.cartItem
        ? action.payload.cartItem
        : action.payload;
      const cartItemId = (action.meta && action.meta.cartItemId)
        ?? getCartItemId(updatedItem);
      const cartItems = cartItemId === null || cartItemId === undefined
        ? state.cartItems
        : state.cartItems.map((item) => (
          String(item.id) === String(cartItemId) ? { ...item, ...updatedItem } : item
        ));
      return {
        ...setCartItems(state, cartItems),
        loading: false,
        error: null,
      };
    }
    case ADD_ITEM_TO_CART_FAILURE:
    case GET_CART_FAILURE:
    case REMOVE_CART_ITEM_FAILURE:
    case UPDATE_CART_ITEM_FAILURE:
      return { ...state, loading: false, error: action.payload };
    default:
      return state;
  }
};

export default cartReducer;
