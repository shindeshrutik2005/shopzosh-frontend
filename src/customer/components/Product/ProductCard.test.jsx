import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useParams } from 'react-router-dom';
import { ShopProvider } from '../../../context/ShopContext';
import HomeSectionCard from '../HomeSectionCard/HomeSectionCard';
import ProductCard from './ProductCard';

const ProductDetailsDestination = () => {
  const { productId } = useParams();
  return <p>Product details {productId}</p>;
};

const renderCard = (Card, product) => render(
  <ShopProvider>
    <MemoryRouter initialEntries={['/']}>
      <Routes>
        <Route path="/" element={<Card product={product} />} />
        <Route path="/product/:productId" element={<ProductDetailsDestination />} />
      </Routes>
    </MemoryRouter>
  </ShopProvider>,
);

const productWithSize = {
  id: 153,
  title: 'Men Shirt',
  brand: 'shruti',
  size: [{ name: 'S', quantity: 1 }],
};

test.each([
  ['listing', ProductCard],
  ['homepage', HomeSectionCard],
])('%s card directs size selection to product details', (label, Card) => {
  renderCard(Card, productWithSize);

  fireEvent.click(screen.getByRole('button', { name: /choose a size/i }));

  expect(screen.getByText('Product details 153')).toBeInTheDocument();
});
