import { customerProductReducer } from './Reducer';
import {
  FIND_PRODUCT_BY_ID_REQUEST,
  FIND_PRODUCT_BY_ID_SUCCESS,
} from './ActionType';

test('fetching a product detail preserves the paginated product list', () => {
  const products = { content: [{ id: 2 }], totalPages: 4 };
  const listingState = {
    products,
    product: null,
    loading: false,
    error: null,
    productLoading: false,
    productError: null,
  };

  const loadingState = customerProductReducer(listingState, {
    type: FIND_PRODUCT_BY_ID_REQUEST,
  });
  const successState = customerProductReducer(loadingState, {
    type: FIND_PRODUCT_BY_ID_SUCCESS,
    payload: { id: 3, title: 'Backend product' },
  });

  expect(loadingState.productLoading).toBe(true);
  expect(successState.productLoading).toBe(false);
  expect(successState.product.id).toBe(3);
  expect(successState.products).toBe(products);
});
