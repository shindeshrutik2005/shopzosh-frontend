import { api } from '../../config/apiConfig';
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

const appendParam = (params, key, value) => {
  if (Array.isArray(value)) {
    value.forEach((item) => params.append(key, item));
  } else if (value !== undefined && value !== null) {
    params.append(key, value);
  }
};

export const findProducts = (reqData) => async (dispatch) => {
  dispatch({ type: FIND_PRODUCTS_REQUEST });

  const {
    colors,
    sizes,
    minPrice,
    maxPrice,
    minDiscount,
    category,
    topCategory,
    stock,
    sort,
    pageNumber,
    pageSize,
  } = reqData;

  const params = new URLSearchParams();
  appendParam(params, 'colors', colors);
  appendParam(params, 'sizes', sizes);
  appendParam(params, 'minPrice', minPrice);
  appendParam(params, 'maxPrice', maxPrice);
  appendParam(params, 'minDiscount', minDiscount);
  appendParam(params, 'category', category);
  appendParam(params, 'topCategory', topCategory);
  appendParam(params, 'stock', stock);
  appendParam(params, 'sort', sort);
  appendParam(params, 'pageNumber', pageNumber);
  appendParam(params, 'pageSize', pageSize);

  try {
    const response = await api.get('/api/products', { params });
    dispatch({ type: FIND_PRODUCTS_SUCCESS, payload: response.data });
  } catch (error) {
    dispatch({
      type: FIND_PRODUCTS_FAILURE,
      payload: getErrorMessage(error, 'Unable to load products.'),
    });
  }
};

export const findProductsById = (reqData) => async (dispatch) => {
  dispatch({ type: FIND_PRODUCT_BY_ID_REQUEST });

  const productId = reqData && reqData.productId;
  if (
    productId === undefined
    || productId === null
    || !/^\d+$/.test(String(productId))
  ) {
    const message = 'A valid product ID is required.';
    dispatch({ type: FIND_PRODUCT_BY_ID_FAILURE, payload: message });
    return { success: false, error: message };
  }

  try {
    const { data } = await api.get(`/api/products/${encodeURIComponent(productId)}`);
    dispatch({ type: FIND_PRODUCT_BY_ID_SUCCESS, payload: data });
    return { success: true, data };
  } catch (error) {
    const message = getErrorMessage(error, 'Unable to load this product.');
    dispatch({
      type: FIND_PRODUCT_BY_ID_FAILURE,
      payload: message,
    });
    return { success: false, error: message };
  }
};

export const searchProducts = (reqData) => async (dispatch) => {
  dispatch({ type: SEARCH_PRODUCTS_REQUEST });

  const {
    query,
    colors,
    sizes,
    minPrice,
    maxPrice,
    minDiscount,
    sort,
    stock,
    pageNumber,
    pageSize,
  } = reqData;

  const params = new URLSearchParams();
  if (query) params.append('query', query);
  appendParam(params, 'colors', colors);
  appendParam(params, 'sizes', sizes);
  appendParam(params, 'minPrice', minPrice);
  appendParam(params, 'maxPrice', maxPrice);
  appendParam(params, 'minDiscount', minDiscount);
  appendParam(params, 'sort', sort);
  appendParam(params, 'stock', stock);
  appendParam(params, 'pageNumber', pageNumber);
  appendParam(params, 'pageSize', pageSize);

  try {
    const response = await api.get('/api/products/search', { params });
    dispatch({ type: SEARCH_PRODUCTS_SUCCESS, payload: response.data });
  } catch (error) {
    dispatch({
      type: SEARCH_PRODUCTS_FAILURE,
      payload: getErrorMessage(error, 'Unable to search products.'),
    });
  }
};

