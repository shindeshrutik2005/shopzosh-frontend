import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { removeCartItem, updateCartItem } from '../../../State/Cart/Action';
import { getProductImageUrl, PRODUCT_IMAGE_FALLBACK } from '../../../utils/productImage';
import { getProductDiscountPercentage } from '../../../utils/productPricing';

export default function CartItem({ item, readOnly = false }) {
  const dispatch = useDispatch();
  const loading = useSelector((state) => state.cart?.loading);
  const product = item?.product || {};
  const image = getProductImageUrl(product.imageUrl);
  const title = product.title || 'Product name unavailable';
  const brand = product.brand || 'Brand unavailable';
  const size = item?.size || 'Not specified';
  const color = product.color || 'Not specified';
  const price = product.price ?? item?.price;
  const discountedPrice = product.discountedPrice ?? item?.discountedPrice;
  const discountPercentage = getProductDiscountPercentage({
    ...product,
    discountedPrice,
    price,
  });
  const quantity = Number(item?.quantity);
  const selectedSize = Array.isArray(product.size)
    ? product.size.find((option) => (
      typeof option !== 'string'
      && String(option?.name).toLowerCase() === String(item?.size || '').toLowerCase()
    ))
    : null;
  const stock = selectedSize
    ? Number(selectedSize.quantity)
    : Number(product.quantity);
  const isAtStockLimit = Number.isFinite(stock) && quantity >= stock;
  const hasQuantity = item?.quantity !== null
    && item?.quantity !== undefined
    && Number.isFinite(quantity);

  return (
    <div className="flex gap-4 rounded-md border p-4 shadow-sm">
      <img
        className="h-32 w-24 rounded object-cover"
        src={image}
        alt={product.title || 'Product image'}
        onError={(event) => {
          event.currentTarget.onerror = null;
          event.currentTarget.src = PRODUCT_IMAGE_FALLBACK;
        }}
      />
      <div className="flex-1">
        <p className="font-semibold">{title}</p>
        <p className="mt-1 text-sm text-gray-500">Brand: {brand} · Size: {size} · Color: {color}</p>
        <div className="mt-3 flex items-center gap-2">
          <span className="font-semibold">{discountedPrice == null ? '—' : `₹${discountedPrice}`}</span>
          <span className="text-gray-400 line-through">{price == null ? '—' : `₹${price}`}</span>
          {discountPercentage > 0 && (
            <span className="font-semibold text-green-600">{discountPercentage}% off</span>
          )}
        </div>
        {readOnly ? (
          <p className="mt-4 text-sm text-gray-600">
            Quantity: {item?.quantity ?? '—'}
          </p>
        ) : <div className="mt-4 flex items-center gap-4">
          <div className="flex items-center rounded border">
            <button
              type="button"
              className="px-3 py-1 disabled:opacity-50"
              disabled={loading || !hasQuantity || quantity <= 1}
              onClick={() => dispatch(updateCartItem(item.id, { quantity: quantity - 1 }))}
              aria-label={`Decrease quantity of ${title}`}
            >
              −
            </button>
            <span className="min-w-10 text-center">{item.quantity ?? '—'}</span>
            <button
              type="button"
              className="px-3 py-1 disabled:opacity-50"
              disabled={loading || !hasQuantity || isAtStockLimit}
              onClick={() => dispatch(updateCartItem(item.id, { quantity: quantity + 1 }))}
              aria-label={`Increase quantity of ${title}`}
            >
              +
            </button>
          </div>
          <button
            type="button"
            className="text-sm font-semibold text-indigo-600 disabled:opacity-50"
            disabled={loading || item.id == null}
            onClick={() => dispatch(removeCartItem(item.id))}
          >
            Remove
          </button>
        </div>}
      </div>
    </div>
  );
}
