import { getProductDiscountPercentage } from './productPricing';

describe('getProductDiscountPercentage', () => {
  it('derives the displayed discount from the actual prices', () => {
    expect(getProductDiscountPercentage({
      price: 999,
      discountedPrice: 899,
      discountPersent: 25,
    })).toBe(10);
  });

  it('uses the declared discount when prices cannot establish one', () => {
    expect(getProductDiscountPercentage({
      price: 0,
      discountedPrice: 100,
      discountPersent: 20,
    })).toBe(20);
  });
});
