import { api } from '../../config/apiConfig';
import {
  CREATE_ORDER_FAILURE,
  CREATE_ORDER_REQUEST,
  CREATE_ORDER_SUCCESS,
  GET_ORDER_BY_ID_FAILURE,
  GET_ORDER_BY_ID_REQUEST,
  GET_ORDER_BY_ID_SUCCESS,
  GET_ORDER_HISTORY_FAILURE,
  GET_ORDER_HISTORY_REQUEST,
  GET_ORDER_HISTORY_SUCCESS,
  CANCEL_ORDER_FAILURE,
  CANCEL_ORDER_REQUEST,
  CANCEL_ORDER_SUCCESS,
  GET_CANCELLED_ORDERS_FAILURE,
  GET_CANCELLED_ORDERS_REQUEST,
  GET_CANCELLED_ORDERS_SUCCESS,
} from './ActionType';

const getErrorMessage = (error, fallbackMessage) => {
  const responseData = error.response && error.response.data;

  if (typeof responseData === 'string' && responseData.trim()) {
    return responseData;
  }

  if (responseData && typeof responseData.message === 'string') {
    return responseData.message;
  }

  if (responseData && typeof responseData.error === 'string') {
    return responseData.error;
  }

  return error.message || fallbackMessage;
};

export const createOrder = (reqData) => async (dispatch) => {
  dispatch({ type: CREATE_ORDER_REQUEST });

  let addressId;

  try {
    const address = reqData && reqData.address;
    addressId = reqData && reqData.addressId !== undefined
      ? reqData.addressId
      : address && address.id;

    if (addressId === undefined || addressId === null || addressId === '') {
      if (!address) {
        throw new Error('A delivery address is required before creating an order.');
      }

      const addressResponse = await api.post('/api/users/address', address);
      addressId = addressResponse.data && addressResponse.data.id;
      if (addressId === undefined || addressId === null || addressId === '') {
        throw new Error('The backend did not return an ID for the saved address.');
      }
    }

    const response = await api.post(
      `/api/orders/create/${encodeURIComponent(addressId)}`,
    );
    const order = response.data;
    if (order?.id === undefined || order?.id === null) {
      throw new Error('The backend did not return an ID for the created order.');
    }

    dispatch({ type: CREATE_ORDER_SUCCESS, payload: order });

    return { success: true, data: order, addressId };
  } catch (error) {
    const message = getErrorMessage(error, 'Unable to create the order.');
    dispatch({
      type: CREATE_ORDER_FAILURE,
      payload: message,
    });
    return { success: false, error: message, addressId };
  }
};

export const getOrderById = (orderId) => async (dispatch) => {
  dispatch({ type: GET_ORDER_BY_ID_REQUEST });

  try {
    const response = await api.get(`/api/orders/${encodeURIComponent(orderId)}`);
    dispatch({ type: GET_ORDER_BY_ID_SUCCESS, payload: response.data });
  } catch (error) {
    dispatch({
      type: GET_ORDER_BY_ID_FAILURE,
      payload: getErrorMessage(error, 'Unable to load this order.'),
    });
  }
};

export const getOrderHistory = () => async (dispatch) => {
  dispatch({ type: GET_ORDER_HISTORY_REQUEST });

  try {
    const response = await api.get('/api/orders/user');
    dispatch({ type: GET_ORDER_HISTORY_SUCCESS, payload: response.data });
  } catch (error) {
    dispatch({
      type: GET_ORDER_HISTORY_FAILURE,
      payload: getErrorMessage(error, 'Unable to load your order history.'),
    });
  }
};

export const cancelOrder = (orderId) => async (dispatch) => {
  dispatch({ type: CANCEL_ORDER_REQUEST });

  try {
    const response = await api.put(`/api/orders/${encodeURIComponent(orderId)}/cancel`);
    dispatch({ type: CANCEL_ORDER_SUCCESS, payload: response.data });
    return { success: true, data: response.data };
  } catch (error) {
    const message = getErrorMessage(error, 'Unable to cancel this order.');
    dispatch({ type: CANCEL_ORDER_FAILURE, payload: message });
    return { success: false, error: message };
  }
};

export const getCancelledOrders = () => async (dispatch) => {
  dispatch({ type: GET_CANCELLED_ORDERS_REQUEST });

  try {
    const response = await api.get('/api/orders/admin/cancelled');
    dispatch({ type: GET_CANCELLED_ORDERS_SUCCESS, payload: response.data });
    return { success: true, data: response.data };
  } catch (error) {
    const message = getErrorMessage(error, 'Unable to load cancelled orders.');
    dispatch({ type: GET_CANCELLED_ORDERS_FAILURE, payload: message });
    return { success: false, error: message };
  }
};
