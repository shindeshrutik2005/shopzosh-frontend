export const PRODUCT_IMAGE_FALLBACK = '/assets/product-unavailable.svg';

export const getProductImageUrl = (imageUrl) => {
  if (typeof imageUrl !== 'string' || !imageUrl.trim()) {
    return PRODUCT_IMAGE_FALLBACK;
  }

  const trimmed = imageUrl.trim();
  if (trimmed.startsWith('/')) {
    return trimmed;
  }

  try {
    const url = new URL(imageUrl, 'http://localhost');
    const isExampleHost = url.hostname === 'example.com'
      || url.hostname.endsWith('.example.com');
    if (!['http:', 'https:'].includes(url.protocol) || isExampleHost) {
      return PRODUCT_IMAGE_FALLBACK;
    }
    return imageUrl;
  } catch {
    return PRODUCT_IMAGE_FALLBACK;
  }
};
