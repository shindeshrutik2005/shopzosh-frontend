import { LOGOUT } from '../../Redux/Auth/ActionType';
import {
  CREATE_PAYMENT_FAILURE,
  CREATE_PAYMENT_REQUEST,
  CREATE_PAYMENT_SUCCESS,
  UPDATE_PAYMENT_FAILURE,
  UPDATE_PAYMENT_REQUEST,
  UPDATE_PAYMENT_SUCCESS,
} from './ActionType';

const initialState = {
  paymentLink: null,
  verification: null,
  error: null,
  loading: false,
};

export const paymentReducer = (state = initialState, action) => {
  switch (action.type) {
    case CREATE_PAYMENT_REQUEST:
    case UPDATE_PAYMENT_REQUEST:
      return { ...state, loading: true, error: null, verification: null };
    case CREATE_PAYMENT_SUCCESS:
      return {
        ...state,
        loading: false,
        error: null,
        paymentLink: action.payload,
      };
    case UPDATE_PAYMENT_SUCCESS:
      return {
        ...state,
        loading: false,
        error: null,
        verification: action.payload,
      };
    case CREATE_PAYMENT_FAILURE:
    case UPDATE_PAYMENT_FAILURE:
      return { ...state, loading: false, error: action.payload };
    case LOGOUT:
      return initialState;
    default:
      return state;
  }
};

export default paymentReducer;
