import React from 'react';
import { fireEvent, render, screen, act } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { createStore } from 'redux';
import ZoshieChatbot from './ZoshieChatbot';

function createAuthStore(initialUser = null, jwt = '') {
  const initialState = { auth: { user: initialUser, jwt } };
  return createStore((state = initialState, action) => {
    if (action.type === 'SET_AUTH') {
      return { auth: { user: action.user, jwt: action.jwt } };
    }
    return state;
  });
}

describe('ZoshieChatbot ShopZosh integration', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    window.localStorage.clear();
  });

  afterEach(() => {
    jest.runOnlyPendingTimers();
    jest.useRealTimers();
  });

  test('renders floating toggle, opens/closes, displays category FAQs, navigates links, and resets on auth change', () => {
    const store = createAuthStore({ id: 10, email: 'user1@test.com' }, 'tok1');

    render(
      <Provider store={store}>
        <MemoryRouter initialEntries={['/']}>
          <ZoshieChatbot />
          <Routes>
            <Route path="/" element={<div>Home</div>} />
            <Route path="/account/order" element={<div>Orders Page</div>} />
          </Routes>
        </MemoryRouter>
      </Provider>,
    );

    const toggle = screen.getByRole('button', { name: 'Open Zoshie chat' });
    fireEvent.click(toggle);

    expect(screen.getByText(/Pick a category below/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Track My Order' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Try & Buy' })).toBeInTheDocument();

    // Quick action -> shows only category FAQs
    fireEvent.click(screen.getByRole('button', { name: 'Track My Order' }));
    act(() => { jest.advanceTimersByTime(350); });
    expect(screen.getByRole('button', { name: 'How can I track my order?' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'What is Try & Buy?' })).not.toBeInTheDocument();

    // Click FAQ chip -> renders answer + internal nav link pill
    fireEvent.click(screen.getByRole('button', { name: 'How can I track my order?' }));
    act(() => { jest.advanceTimersByTime(350); });
    const navBtn = screen.getByRole('button', { name: 'Open My Orders' });
    fireEvent.click(navBtn);
    expect(screen.getByText('Orders Page')).toBeInTheDocument();

    // Conversation preserved on navigation, cleared when user changes/logs out
    expect(screen.getByText(/live status tracker/i)).toBeInTheDocument();
    act(() => { store.dispatch({ type: 'SET_AUTH', user: null, jwt: '' }); });
    expect(screen.queryByText(/live status tracker/i)).not.toBeInTheDocument();

    // Close and reopen cleanly
    fireEvent.click(screen.getByRole('button', { name: 'Close chat' }));
    expect(screen.getByRole('button', { name: 'Open Zoshie chat' })).toHaveAttribute('aria-expanded', 'false');
  });
});
