import { getProductImageUrl, PRODUCT_IMAGE_FALLBACK } from './productImage';

test('uses the local fallback for missing and example-host images', () => {
  expect(getProductImageUrl('')).toBe(PRODUCT_IMAGE_FALLBACK);
  expect(getProductImageUrl('https://example.com/kurta.jpg')).toBe(PRODUCT_IMAGE_FALLBACK);
});

test('preserves valid backend image URLs', () => {
  expect(getProductImageUrl('https://images.example-store.test/product.jpg'))
    .toBe('https://images.example-store.test/product.jpg');
});
