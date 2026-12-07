import { api } from '../../config/apiConfig';
import {
  GET_USER_FAILURE,
  GET_USER_REQUEST,
  GET_USER_SUCCESS,
  LOGIN_FAILURE,
  LOGIN_REQUEST,
  LOGIN_SUCCESS,
  LOGOUT,
  REGISTER_FAILURE,
  REGISTER_REQUEST,
  REGISTER_SUCCESS,
} from './ActionType';

const getErrorMessage = (error, fallbackMessage) => {
  const responseData = error.response && error.response.data;

  if (typeof responseData === 'string' && responseData.trim()) return responseData;
  if (responseData && typeof responseData.message === 'string') return responseData.message;
  if (responseData && typeof responseData.error === 'string') return responseData.error;
  return error.message || fallbackMessage;
};

const authenticate = (endpoint, requestData, dispatch, requestType, successType, failureType) => (
  (async () => {
    dispatch({ type: requestType });

    try {
      const { data } = await api.post(endpoint, requestData);
      if (typeof data?.jwt !== 'string' || !data.jwt.trim()) {
        throw new Error('The authentication service did not return a valid session token.');
      }

      window.localStorage.setItem('jwt', data.jwt);
      dispatch({ type: successType, payload: data.jwt });

      const profileResponse = await api.get('/api/users/profile');
      dispatch({ type: GET_USER_SUCCESS, payload: profileResponse.data });
      return { success: true, user: profileResponse.data };
    } catch (error) {
      window.localStorage.removeItem('jwt');
      const message = getErrorMessage(error, 'Unable to authenticate this account.');
      dispatch({ type: failureType, payload: message });
      return { success: false, error: message };
    }
  })()
);

export const register = (requestData) => (dispatch) => (
  authenticate('/auth/signup', requestData, dispatch, REGISTER_REQUEST, REGISTER_SUCCESS, REGISTER_FAILURE)
);

export const login = (requestData) => (dispatch) => (
  authenticate('/auth/signin', requestData, dispatch, LOGIN_REQUEST, LOGIN_SUCCESS, LOGIN_FAILURE)
);

export const getUserProfile = () => async (dispatch) => {
  dispatch({ type: GET_USER_REQUEST });

  try {
    const { data } = await api.get('/api/users/profile');
    dispatch({ type: GET_USER_SUCCESS, payload: data });
    return { success: true, user: data };
  } catch (error) {
    const message = getErrorMessage(error, 'Unable to load your profile.');
    window.localStorage.removeItem('jwt');
    dispatch({ type: GET_USER_FAILURE, payload: message });
    return { success: false, error: message };
  }
};

export const logout = () => (dispatch) => {
  window.localStorage.removeItem('shopzosh_demo_user');
  window.localStorage.removeItem('jwt');
  dispatch({ type: LOGOUT });
};
