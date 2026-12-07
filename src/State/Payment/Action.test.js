import { api } from '../../config/apiConfig';
import { createPayment, updatePayment } from './Action';
import {
  CREATE_PAYMENT_FAILURE,
  CREATE_PAYMENT_REQUEST,
  CREATE_PAYMENT_SUCCESS,
  UPDATE_PAYMENT_FAILURE,
  UPDATE_PAYMENT_REQUEST,
  UPDATE_PAYMENT_SUCCESS,
} from './ActionType';

jest.mock('../../config/apiConfig', () => ({
  api: {
    get: jest.fn(),
    post: jest.fn(),
  },
}));

describe('payment API actions', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('requests a payment link by order ID and stores the backend response', async () => {
    const paymentLink = {
      payment_link_url: 'https://rzp.io/i/test-link',
      payment_link_id: 'plink_test',
    };
    api.post.mockResolvedValue({ data: paymentLink });
    const dispatch = jest.fn();
    const originalLocation = Object.getOwnPropertyDescriptor(window, 'location');
    const redirect = jest.fn();
    Object.defineProperty(window, 'location', {
      configurable: true,
      value: { assign: redirect },
    });

    try {
      await expect(createPayment({ orderId: 7 })(dispatch)).resolves.toEqual({
        success: true,
        data: paymentLink,
      });
    } finally {
      Object.defineProperty(window, 'location', originalLocation);
    }

    expect(api.post).toHaveBeenCalledWith('/api/payments/7');
    expect(redirect).toHaveBeenCalledWith(paymentLink.payment_link_url);
    expect(dispatch.mock.calls.map(([action]) => action.type)).toEqual([
      CREATE_PAYMENT_REQUEST,
      CREATE_PAYMENT_SUCCESS,
    ]);
  });

  test('does not report success for a response with a non-Razorpay redirect URL', async () => {
    api.post.mockResolvedValue({
      data: { payment_link_url: 'https://attacker.example/payment' },
    });
    const dispatch = jest.fn();

    await expect(createPayment({ orderId: 7 })(dispatch)).resolves.toMatchObject({
      success: false,
    });
    expect(dispatch.mock.calls.map(([action]) => action.type)).toEqual([
      CREATE_PAYMENT_REQUEST,
      CREATE_PAYMENT_FAILURE,
    ]);
  });

  test('sends actual Payment Link callback fields separately from the order ID', async () => {
    const callback = {
      orderId: 7,
      paymentId: 'pay_test',
      paymentLinkId: 'plink_test',
      referenceId: '7',
      paymentLinkStatus: 'paid',
      signature: 'signed-callback',
    };
    const verification = { success: true, paymentStatus: 'PAID' };
    api.get.mockResolvedValue({ data: verification });
    const dispatch = jest.fn();

    await expect(updatePayment(callback)(dispatch)).resolves.toEqual({
      success: true,
      data: verification,
    });

    expect(api.get).toHaveBeenCalledWith('/api/payments', {
      params: {
        order_id: 7,
        razorpay_payment_id: 'pay_test',
        razorpay_payment_link_id: 'plink_test',
        razorpay_payment_link_reference_id: '7',
        razorpay_payment_link_status: 'paid',
        razorpay_signature: 'signed-callback',
      },
    });
    expect(dispatch.mock.calls.map(([action]) => action.type)).toEqual([
      UPDATE_PAYMENT_REQUEST,
      UPDATE_PAYMENT_SUCCESS,
    ]);
  });

  test('rejects incomplete callback fields without calling the backend', async () => {
    const dispatch = jest.fn();

    await expect(updatePayment({ orderId: 7 })(dispatch)).resolves.toMatchObject({
      success: false,
      error: 'The Razorpay callback is incomplete.',
    });

    expect(api.get).not.toHaveBeenCalled();
    expect(dispatch.mock.calls.map(([action]) => action.type)).toEqual([
      UPDATE_PAYMENT_REQUEST,
      UPDATE_PAYMENT_FAILURE,
    ]);
  });
});
