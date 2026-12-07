import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useSelector } from 'react-redux';
import { api } from '../../../config/apiConfig';
import ProductReviews from './ProductReviews';

jest.mock('react-redux', () => ({
  useSelector: jest.fn(),
}));

jest.mock('../../../config/apiConfig', () => ({
  api: {
    get: jest.fn(),
    post: jest.fn(),
  },
}));

describe('ProductReviews', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useSelector.mockReturnValue({ jwt: 'test-token' });
    api.get.mockResolvedValue({ data: [{ id: 1, review: 'Comfortable fit.' }] });
  });

  it('loads real reviews and submits new review text with the numeric product ID', async () => {
    api.post.mockResolvedValue({ data: { id: 2, review: 'Great quality.' } });
    render(<ProductReviews productId={153} />);

    expect(await screen.findByText('Comfortable fit.')).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Write a review'), {
      target: { value: 'Great quality.' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Submit review' }));

    await waitFor(() => {
      expect(api.post).toHaveBeenCalledWith('/api/reviews', {
        productId: 153,
        review: 'Great quality.',
      });
    });
    expect(await screen.findByRole('status')).toHaveTextContent('Your review was submitted.');
  });

  it('does not request protected reviews when the visitor is signed out', async () => {
    useSelector.mockReturnValue({ jwt: null });
    render(<ProductReviews productId={153} />);

    expect(await screen.findByText(/Sign in to view customer reviews/)).toBeInTheDocument();
    expect(api.get).not.toHaveBeenCalled();
  });
});
