import { api } from '../../config/apiConfig';
import {
  addItemToCart,
  getCart,
  removeCartItem,
  updateCartItem,
} from './Action';
import {
  ADD_ITEM_TO_CART_FAILURE,
  ADD_ITEM_TO_CART_REQUEST,
  ADD_ITEM_TO_CART_SUCCESS,
  GET_CART_FAILURE,
  GET_CART_REQUEST,
  GET_CART_SUCCESS,
  REMOVE_CART_ITEM_FAILURE,
  REMOVE_CART_ITEM_REQUEST,
  REMOVE_CART_ITEM_SUCCESS,
  UPDATE_CART_ITEM_FAILURE,
  UPDATE_CART_ITEM_REQUEST,
  UPDATE_CART_ITEM_SUCCESS,
} from './ActionType';

jest.mock('../../config/apiConfig', () => ({
  api: {
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
    delete: jest.fn(),
  },
}));

describe('cart API actions', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('fetches the authenticated user cart and stores the backend response', async () => {
    const cart = { cartItems: [], totalPrice: 0 };
    api.get.mockResolvedValue({ data: cart });
    const dispatch = jest.fn();

    await expect(getCart()(dispatch)).resolves.toEqual({ success: true, data: cart });

    expect(api.get).toHaveBeenCalledWith('/api/cart');
    expect(dispatch.mock.calls.map(([action]) => action.type)).toEqual([
      GET_CART_REQUEST,
      GET_CART_SUCCESS,
    ]);
    expect(dispatch.mock.calls[1][0].payload).toBe(cart);
  });

  test('posts the backend add-item payload and returns success only after the request resolves', async () => {
    const request = { productId: '3', size: 'L', quantity: 1 };
    api.post.mockResolvedValue({ data: 'Item added to cart successfully' });
    const dispatch = jest.fn();

    await expect(addItemToCart(request)(dispatch)).resolves.toEqual({
      success: true,
      data: 'Item added to cart successfully',
    });

    expect(api.post).toHaveBeenCalledWith('/api/cart/add', request);
    expect(dispatch.mock.calls.map(([action]) => action.type)).toEqual([
      ADD_ITEM_TO_CART_REQUEST,
      ADD_ITEM_TO_CART_SUCCESS,
    ]);
  });

  test('returns a failed result and dispatches the API error', async () => {
    api.post.mockRejectedValue({
      response: { data: { message: 'Unauthorized' } },
      message: 'Request failed',
    });
    const dispatch = jest.fn();

    await expect(addItemToCart({ productId: '3' })(dispatch)).resolves.toEqual({
      success: false,
      error: 'Unauthorized',
    });

    expect(dispatch.mock.calls.map(([action]) => action.type)).toEqual([
      ADD_ITEM_TO_CART_REQUEST,
      ADD_ITEM_TO_CART_FAILURE,
    ]);
    expect(dispatch.mock.calls[1][0].payload).toBe('Unauthorized');
  });

  test('dispatches cart fetch failures without reporting success', async () => {
    api.get.mockRejectedValue(new Error('Network unavailable'));
    const dispatch = jest.fn();

    await expect(getCart()(dispatch)).resolves.toMatchObject({ success: false });
    expect(dispatch.mock.calls.map(([action]) => action.type)).toEqual([
      GET_CART_REQUEST,
      GET_CART_FAILURE,
    ]);
  });

  test('updates a cart item with its ID without refetching the entire cart', async () => {
    const updatedItem = { id: 8, quantity: 2, price: 200 };
    api.put.mockResolvedValue({ data: updatedItem });
    const dispatch = jest.fn();

    await expect(updateCartItem(8, { quantity: 2 })(dispatch)).resolves.toEqual({
      success: true,
      data: updatedItem,
    });

    expect(api.put).toHaveBeenCalledWith('/api/cart/items/8', { quantity: 2 });
    expect(api.get).not.toHaveBeenCalled();
    expect(dispatch.mock.calls.map(([action]) => action.type)).toEqual([
      UPDATE_CART_ITEM_REQUEST,
      UPDATE_CART_ITEM_SUCCESS,
    ]);
  });

  test('removes the requested cart item and refreshes the cart', async () => {
    const cart = { cartItems: [], totalPrice: 0 };
    api.delete.mockResolvedValue({ data: 'Cart item removed successfully' });
    api.get.mockResolvedValue({ data: cart });
    const dispatch = jest.fn((action) => (
      typeof action === 'function' ? action(dispatch) : action
    ));

    await expect(removeCartItem(8)(dispatch)).resolves.toMatchObject({ success: true });

    expect(api.delete).toHaveBeenCalledWith('/api/cart/items/8');
    expect(api.get).toHaveBeenCalledWith('/api/cart');
    expect(dispatch.mock.calls.map(([action]) => (
      typeof action === 'function' ? 'THUNK' : action.type
    ))).toEqual([
      REMOVE_CART_ITEM_REQUEST,
      REMOVE_CART_ITEM_SUCCESS,
      'THUNK',
      GET_CART_REQUEST,
      GET_CART_SUCCESS,
    ]);
    expect(dispatch.mock.calls[1][0].meta.cartItemId).toBe(8);
  });

  test('does not refresh or report success when an item update fails', async () => {
    api.put.mockRejectedValue({
      response: { data: { message: 'Update rejected' } },
    });
    const dispatch = jest.fn();

    await expect(updateCartItem(8, { quantity: 2 })(dispatch)).resolves.toEqual({
      success: false,
      error: 'Update rejected',
    });

    expect(api.get).not.toHaveBeenCalled();
    expect(dispatch.mock.calls.map(([action]) => action.type)).toEqual([
      UPDATE_CART_ITEM_REQUEST,
      UPDATE_CART_ITEM_FAILURE,
    ]);
  });

  test('does not refresh or report success when removing an item fails', async () => {
    api.delete.mockRejectedValue({
      response: { data: { message: 'Remove rejected' } },
    });
    const dispatch = jest.fn();

    await expect(removeCartItem(8)(dispatch)).resolves.toEqual({
      success: false,
      error: 'Remove rejected',
    });

    expect(api.get).not.toHaveBeenCalled();
    expect(dispatch.mock.calls.map(([action]) => action.type)).toEqual([
      REMOVE_CART_ITEM_REQUEST,
      REMOVE_CART_ITEM_FAILURE,
    ]);
  });
});
