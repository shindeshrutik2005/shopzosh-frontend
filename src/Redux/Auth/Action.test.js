import { api } from '../../config/apiConfig';
import { login, register } from './Action';
import {
  GET_USER_SUCCESS,
  LOGIN_SUCCESS,
  REGISTER_SUCCESS,
} from './ActionType';

jest.mock('../../config/apiConfig', () => ({
  api: {
    get: jest.fn(),
    post: jest.fn(),
  },
}));

describe('backend authentication actions', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    window.localStorage.clear();
  });

  test('signs in, stores the JWT, and loads the authenticated profile', async () => {
    const profile = { id: 10, email: 'customer@example.com' };
    api.post.mockResolvedValue({ data: { jwt: 'test-jwt' } });
    api.get.mockResolvedValue({ data: profile });
    const dispatch = jest.fn();

    const result = await login({
      email: 'customer@example.com',
      password: 'password',
    })(dispatch);

    expect(api.post).toHaveBeenCalledWith('/auth/signin', {
      email: 'customer@example.com',
      password: 'password',
    });
    expect(api.get).toHaveBeenCalledWith('/api/users/profile');
    expect(window.localStorage.getItem('jwt')).toBe('test-jwt');
    expect(dispatch.mock.calls.map(([action]) => action.type)).toContain(LOGIN_SUCCESS);
    expect(dispatch.mock.calls.map(([action]) => action.type)).toContain(GET_USER_SUCCESS);
    expect(result).toEqual({ success: true, user: profile });
  });

  test('uses the backend signup endpoint and payload', async () => {
    api.post.mockResolvedValue({ data: { jwt: 'signup-jwt' } });
    api.get.mockResolvedValue({ data: { id: 11, email: 'new@example.com' } });
    const dispatch = jest.fn();

    const result = await register({
      firstName: 'New',
      lastName: 'Customer',
      email: 'new@example.com',
      password: 'password',
    })(dispatch);

    expect(api.post).toHaveBeenCalledWith('/auth/signup', expect.objectContaining({
      firstName: 'New',
      lastName: 'Customer',
      email: 'new@example.com',
    }));
    expect(dispatch.mock.calls.map(([action]) => action.type)).toContain(REGISTER_SUCCESS);
    expect(result.success).toBe(true);
  });
});
