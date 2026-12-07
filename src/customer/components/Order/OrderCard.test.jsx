import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import OrderCard from './OrderCard';

it('renders an order card without forwarding legacy Grid props to the DOM', () => {
  const consoleError = jest.spyOn(console, 'error').mockImplementation(() => {});

  try {
    render(
      <MemoryRouter>
        <OrderCard
          order={{
            id: 1,
            orderId: 'ORDER-1',
            orderItems: [{ product: { title: 'Test shirt' }, size: 'M' }],
          }}
        />
      </MemoryRouter>,
    );

    expect(screen.getByRole('button', { name: 'View order ORDER-1 expand tracking' })).toBeInTheDocument();
    expect(consoleError.mock.calls.flat().join(' ')).not.toMatch(/non-boolean attribute.*item/i);
  } finally {
    consoleError.mockRestore();
  }
});
