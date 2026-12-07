import { api } from '../../config/apiConfig';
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

const getErrorMessage = (error, fallbackMessage) => {
  const responseData = error.response && error.response.data;

  if (typeof responseData === 'string' && responseData.trim()) return responseData;
  if (responseData && typeof responseData.message === 'string') return responseData.message;
  if (responseData && typeof responseData.error === 'string') return responseData.error;
  return error.message || fallbackMessage;
};

export const getCart = () => async (dispatch) => {
  dispatch({ type: GET_CART_REQUEST });

  try {
    const { data } = await api.get('/api/cart');
    dispatch({ type: GET_CART_SUCCESS, payload: data });
    return { success: true, data };
  } catch (error) {
    const message = getErrorMessage(error, 'Unable to load your cart.');
    dispatch({ type: GET_CART_FAILURE, payload: message });
    return { success: false, error: message };
  }
};

export const addItemToCart = (reqData) => async (dispatch) => {
  dispatch({ type: ADD_ITEM_TO_CART_REQUEST });

  try {
    const { data } = await api.post('/api/cart/add', reqData);
    dispatch({ type: ADD_ITEM_TO_CART_SUCCESS, payload: data });
    return { success: true, data };
  } catch (error) {
    const message = getErrorMessage(error, 'Unable to add this product to your cart.');
    dispatch({ type: ADD_ITEM_TO_CART_FAILURE, payload: message });
    return { success: false, error: message };
  }
};

export const updateCartItem = (cartItemId, reqData) => async (dispatch) => {
  dispatch({ type: UPDATE_CART_ITEM_REQUEST });

  try {
    const { data } = await api.put(
      `/api/cart/items/${encodeURIComponent(cartItemId)}`,
      reqData,
    );
    dispatch({
      type: UPDATE_CART_ITEM_SUCCESS,
      payload: data,
      meta: { cartItemId },
    });
    return { success: true, data };
  } catch (error) {
    const message = getErrorMessage(error, 'Unable to update this cart item.');
    dispatch({ type: UPDATE_CART_ITEM_FAILURE, payload: message });
    return { success: false, error: message };
  }
};

export const removeCartItem = (cartItemId) => async (dispatch) => {
  dispatch({ type: REMOVE_CART_ITEM_REQUEST });

  try {
    const { data } = await api.delete(
      `/api/cart/items/${encodeURIComponent(cartItemId)}`,
    );
    dispatch({
      type: REMOVE_CART_ITEM_SUCCESS,
      payload: data,
      meta: { cartItemId },
    });
    await dispatch(getCart());
    return { success: true, data };
  } catch (error) {
    const message = getErrorMessage(error, 'Unable to remove this cart item.');
    dispatch({ type: REMOVE_CART_ITEM_FAILURE, payload: message });
    return { success: false, error: message };
  }
};
