import { api } from '../../config/apiConfig';
import {
  CREATE_PAYMENT_FAILURE,
  CREATE_PAYMENT_REQUEST,
  CREATE_PAYMENT_SUCCESS,
  UPDATE_PAYMENT_FAILURE,
  UPDATE_PAYMENT_REQUEST,
  UPDATE_PAYMENT_SUCCESS,
} from './ActionType';

const getErrorMessage = (error, fallbackMessage) => {
  const responseData = error.response && error.response.data;

  if (typeof responseData === 'string' && responseData.trim()) {
    return responseData;
  }
  if (typeof responseData?.message === 'string') {
    return responseData.message;
  }
  if (typeof responseData?.error === 'string') {
    return responseData.error;
  }
  return error.message || fallbackMessage;
};

const isRazorpayPaymentUrl = (value) => {
  if (typeof value !== 'string') return false;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && url.hostname === 'rzp.io';
  } catch {
    return false;
  }
};

export const createPayment = (reqData) => async (dispatch) => {
  dispatch({ type: CREATE_PAYMENT_REQUEST });

  try {
    const orderId = reqData?.orderId;
    if (orderId === undefined || orderId === null || orderId === '') {
      throw new Error('An order ID is required before starting payment.');
    }

    const response = await api.post(
      `/api/payments/${encodeURIComponent(orderId)}`,
    );
    const paymentLink = response.data;

    if (!isRazorpayPaymentUrl(paymentLink?.payment_link_url)) {
      throw new Error('The backend did not return a valid Razorpay payment link.');
    }

    dispatch({ type: CREATE_PAYMENT_SUCCESS, payload: paymentLink });
    if (typeof window !== 'undefined') {
      window.location.assign(paymentLink.payment_link_url);
    }
    return { success: true, data: paymentLink };
  } catch (error) {
    const message = getErrorMessage(error, 'Unable to start payment.');
    dispatch({ type: CREATE_PAYMENT_FAILURE, payload: message });
    return { success: false, error: message };
  }
};

export const updatePayment = (reqData) => async (dispatch) => {
  dispatch({ type: UPDATE_PAYMENT_REQUEST });

  try {
    const requiredFields = [
      'orderId',
      'paymentId',
      'paymentLinkId',
      'referenceId',
      'paymentLinkStatus',
      'signature',
    ];
    if (requiredFields.some((field) => (
      reqData?.[field] === undefined
      || reqData[field] === null
      || reqData[field] === ''
    ))) {
      throw new Error('The Razorpay callback is incomplete.');
    }

    const response = await api.get('/api/payments', {
      params: {
        order_id: reqData.orderId,
        razorpay_payment_id: reqData.paymentId,
        razorpay_payment_link_id: reqData.paymentLinkId,
        razorpay_payment_link_reference_id: reqData.referenceId,
        razorpay_payment_link_status: reqData.paymentLinkStatus,
        razorpay_signature: reqData.signature,
      },
    });

    dispatch({ type: UPDATE_PAYMENT_SUCCESS, payload: response.data });
    return { success: true, data: response.data };
  } catch (error) {
    const message = getErrorMessage(error, 'Unable to verify the payment.');
    dispatch({ type: UPDATE_PAYMENT_FAILURE, payload: message });
    return { success: false, error: message };
  }
};
