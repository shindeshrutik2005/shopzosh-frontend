export const getProductDiscountPercentage = (product = {}) => {
  const price = Number(product.price);
  const discountedPrice = Number(product.discountedPrice);

  if (Number.isFinite(price) && price > 0 && Number.isFinite(discountedPrice)) {
    if (discountedPrice < 0 || discountedPrice > price) return 0;
    return Math.round(((price - discountedPrice) / price) * 100);
  }

  const declaredDiscount = Number(product.discountPersent);
  return Number.isFinite(declaredDiscount) && declaredDiscount > 0
    ? Math.round(declaredDiscount)
    : 0;
};
