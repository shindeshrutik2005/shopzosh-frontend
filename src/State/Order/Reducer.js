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

const initialState = {
  orders: [],
  order: null,
  cancelledOrders: [],
  error: null,
  loading: false,
  cancelLoading: false,
};

export const orderReducer = (state = initialState, action) => {
  switch (action.type) {
    case CREATE_ORDER_REQUEST:
    case GET_ORDER_BY_ID_REQUEST:
    case GET_ORDER_HISTORY_REQUEST:
    case GET_CANCELLED_ORDERS_REQUEST:
      return { ...state, loading: true, error: null };
    case CANCEL_ORDER_REQUEST:
      return { ...state, cancelLoading: true, error: null };
    case CREATE_ORDER_SUCCESS:
    case GET_ORDER_BY_ID_SUCCESS:
      return {
        ...state,
        loading: false,
        error: null,
        order: action.payload,
      };
    case GET_ORDER_HISTORY_SUCCESS:
      return {
        ...state,
        loading: false,
        error: null,
        orders: action.payload,
      };
    case GET_CANCELLED_ORDERS_SUCCESS:
      return {
        ...state,
        loading: false,
        error: null,
        cancelledOrders: action.payload,
      };
    case CANCEL_ORDER_SUCCESS:
      return {
        ...state,
        cancelLoading: false,
        error: null,
        order: action.payload,
        orders: state.orders.map((o) =>
          o.id === action.payload.id ? action.payload : o
        ),
      };
    case CREATE_ORDER_FAILURE:
    case GET_ORDER_BY_ID_FAILURE:
    case GET_ORDER_HISTORY_FAILURE:
    case GET_CANCELLED_ORDERS_FAILURE:
      return { ...state, loading: false, error: action.payload };
    case CANCEL_ORDER_FAILURE:
      return { ...state, cancelLoading: false, error: action.payload };
    default:
      return state;
  }
};

export default orderReducer;
