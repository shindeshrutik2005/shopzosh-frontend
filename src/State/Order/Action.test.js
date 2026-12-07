import { api } from '../../config/apiConfig';
import { createOrder } from './Action';
import {
  CREATE_ORDER_FAILURE,
  CREATE_ORDER_REQUEST,
  CREATE_ORDER_SUCCESS,
} from './ActionType';

jest.mock('../../config/apiConfig', () => ({
  api: {
    post: jest.fn(),
  },
}));

describe('order creation action', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('saves the submitted address and creates the order without sending navigation state', async () => {
    const address = {
      firstName: 'Ada',
      lastName: 'Lovelace',
      streetAddress: '1 Main Street',
      city: 'Pune',
      state: 'Maharashtra',
      zipCode: '415001',
      mobile: '9999999999',
    };
    const order = { id: 21, orderId: 'order-uuid' };
    api.post
      .mockResolvedValueOnce({ data: { id: 9 } })
      .mockResolvedValueOnce({ data: order });
    const dispatch = jest.fn();

    await expect(createOrder({ address, navigate: jest.fn() })(dispatch)).resolves.toEqual({
      success: true,
      data: order,
      addressId: 9,
    });

    expect(api.post).toHaveBeenNthCalledWith(1, '/api/users/address', address);
    expect(api.post).toHaveBeenNthCalledWith(2, '/api/orders/create/9');
    expect(dispatch.mock.calls.map(([action]) => action.type)).toEqual([
      CREATE_ORDER_REQUEST,
      CREATE_ORDER_SUCCESS,
    ]);
  });

  test('does not navigate on order failure and returns the saved address ID for retry', async () => {
    const navigate = jest.fn();
    api.post
      .mockResolvedValueOnce({ data: { id: 9 } })
      .mockRejectedValueOnce({
        response: { data: { message: 'Order service unavailable' } },
      });
    const dispatch = jest.fn();

    await expect(createOrder({
      address: { firstName: 'Ada' },
      navigate,
    })(dispatch)).resolves.toEqual({
      success: false,
      error: 'Order service unavailable',
      addressId: 9,
    });

    expect(dispatch.mock.calls.map(([action]) => action.type)).toEqual([
      CREATE_ORDER_REQUEST,
      CREATE_ORDER_FAILURE,
    ]);
    expect(navigate).not.toHaveBeenCalled();
  });
});
