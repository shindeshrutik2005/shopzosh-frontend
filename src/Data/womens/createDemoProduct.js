export const createDemoProduct = ({
  id,
  category,
  categoryLabel,
  title,
  imageUrl,
  sourceImageUrl,
  color,
  price,
  discountedPrice,
  sizeNames,
}) => {
  const size = sizeNames.map((name) => ({
    name,
    quantity: name === 'Free Size' ? 10 : 5,
  }));

  return {
    id,
    imageUrl,
    sourceImageUrl,
    brand: 'Brand not supplied',
    title,
    color,
    discountedPrice,
    price,
    discountPersent: Math.round(((price - discountedPrice) / price) * 100),
    size,
    quantity: size.reduce((total, item) => total + item.quantity, 0),
    topLavelCategory: 'Women',
    secondLavelCategory: 'Clothing',
    thirdLavelCategory: category,
    shortDescription: `Women's ${categoryLabel} shown in the supplied product image.`,
    description:
      'Sample catalog data. Product-specific brand, fabric, sizing, stock, and commercial pricing were not supplied. The displayed sizes, quantities, and prices are demo values and must be confirmed before sale.',
    detailedDescription:
      'This listing uses the product image supplied for this category. No specifications beyond the visible image were provided. Confirm the product title, brand, material, exact size availability, stock, and sample prices before publishing it for sale.',
    sampleCatalogData: true,
  };
};
