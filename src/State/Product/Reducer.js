import {
  FIND_PRODUCT_BY_ID_FAILURE,
  FIND_PRODUCT_BY_ID_REQUEST,
  FIND_PRODUCT_BY_ID_SUCCESS,
  FIND_PRODUCTS_FAILURE,
  FIND_PRODUCTS_REQUEST,
  FIND_PRODUCTS_SUCCESS,
  SEARCH_PRODUCTS_FAILURE,
  SEARCH_PRODUCTS_REQUEST,
  SEARCH_PRODUCTS_SUCCESS,
} from './ActionType';

const initialState = {
  products: [],
  searchProducts: [],
  product: null,
  loading: false,
  error: null,
  productLoading: false,
  productError: null,
  searchLoading: false,
  searchError: null,
};

export const customerProductReducer = (state = initialState, action) => {
  switch (action.type) {
    case FIND_PRODUCTS_REQUEST:
      return { ...state, loading: true, error: null };
    case FIND_PRODUCT_BY_ID_REQUEST:
      return { ...state, product: null, productLoading: true, productError: null };
    case SEARCH_PRODUCTS_REQUEST:
      return { ...state, searchLoading: true, searchError: null };
    case FIND_PRODUCTS_SUCCESS:
      return {
        ...state,
        loading: false,
        error: null,
        products: action.payload,
      };
    case FIND_PRODUCT_BY_ID_SUCCESS:
      return {
        ...state,
        productLoading: false,
        productError: null,
        product: action.payload,
      };
    case SEARCH_PRODUCTS_SUCCESS:
      return {
        ...state,
        searchLoading: false,
        searchError: null,
        searchProducts: action.payload,
      };
    case FIND_PRODUCTS_FAILURE:
      return { ...state, loading: false, error: action.payload };
    case FIND_PRODUCT_BY_ID_FAILURE:
      return { ...state, productLoading: false, productError: action.payload };
    case SEARCH_PRODUCTS_FAILURE:
      return { ...state, searchLoading: false, searchError: action.payload };
    default:
      return state;
  }
};

export default customerProductReducer;
