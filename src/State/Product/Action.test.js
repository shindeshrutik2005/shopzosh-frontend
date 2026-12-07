import { api } from '../../config/apiConfig';
import { findProductsById } from './Action';
import {
  FIND_PRODUCT_BY_ID_FAILURE,
  FIND_PRODUCT_BY_ID_REQUEST,
  FIND_PRODUCT_BY_ID_SUCCESS,
} from './ActionType';

jest.mock('../../config/apiConfig', () => ({
  api: {
    get: jest.fn(),
  },
}));

describe('findProductsById', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('loads products using numeric backend IDs', async () => {
    const product = { id: 153, title: 'Backend product' };
    api.get.mockResolvedValue({ data: product });
    const dispatch = jest.fn();

    const result = await findProductsById({ productId: '153' })(dispatch);

    expect(api.get).toHaveBeenCalledWith('/api/products/153');
    expect(dispatch.mock.calls.map(([action]) => action.type)).toEqual([
      FIND_PRODUCT_BY_ID_REQUEST,
      FIND_PRODUCT_BY_ID_SUCCESS,
    ]);
    expect(result).toEqual({ success: true, data: product });
  });

  test('does not request the backend with a product slug', async () => {
    const dispatch = jest.fn();

    const result = await findProductsById({ productId: 'women-sweatshirt-02' })(dispatch);

    expect(api.get).not.toHaveBeenCalled();
    expect(dispatch.mock.calls.map(([action]) => action.type)).toEqual([
      FIND_PRODUCT_BY_ID_REQUEST,
      FIND_PRODUCT_BY_ID_FAILURE,
    ]);
    expect(result.success).toBe(false);
  });
});
