import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import FavoriteIcon from '@mui/icons-material/Favorite';
import { getCart } from '../../../State/Cart/Action';
import { useShop } from '../../../context/ShopContext';
import { getProductImageUrl, PRODUCT_IMAGE_FALLBACK } from '../../../utils/productImage';
import { getProductDiscountPercentage } from '../../../utils/productPricing';

export default function Wishlist() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { wishlist, toggleWishlist } = useShop();
  const cartLoading = useSelector((state) => state.cart?.loading);
  const [message, setMessage] = useState('');

  const handleAddToCart = (product) => {
    setMessage('');
    if (!product?.id || !/^\d+$/.test(String(product.id))) {
      setMessage('This wishlist item does not have a valid backend product ID.');
      return;
    }
    navigate(`/product/${product.id}`);
  };

  if (!wishlist.length) return <main className="px-6 py-20 text-center"><h1 className="text-3xl font-bold">Your wishlist is empty</h1><button type="button" onClick={() => navigate('/')} className="mt-6 font-semibold text-indigo-600">Explore products</button></main>;
  return (
    <main className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="mb-6 text-3xl font-bold">My Wishlist</h1>
      {message && <p role="status" className="mb-4 text-sm text-gray-700">{message}</p>}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {wishlist.map((product) => {
          const discountPercentage = getProductDiscountPercentage(product);
          return (
            <article key={product.id} className="overflow-hidden rounded-lg border">
              <button type="button" className="h-72 w-full" onClick={() => navigate(`/product/${product.id}`)}>
                <img
                  className="h-full w-full object-cover"
                  src={getProductImageUrl(product.imageUrl)}
                  alt={product.title || 'Product image'}
                  onError={(event) => {
                    event.currentTarget.onerror = null;
                    event.currentTarget.src = PRODUCT_IMAGE_FALLBACK;
                  }}
                />
              </button>
              <div className="p-4">
                <p className="font-bold opacity-60">{product.brand}</p><p className="mt-1 truncate">{product.title}</p>
                <div className="mt-2 flex flex-wrap items-center gap-x-2">
                  <p className="font-semibold">₹{product.discountedPrice}</p>
                  {product.price != null && <p className="text-sm text-gray-400 line-through">₹{product.price}</p>}
                  {discountPercentage > 0 && <p className="text-sm font-semibold text-green-600">{discountPercentage}% off</p>}
                </div>
                <div className="mt-4 flex gap-2">
                  <button type="button" onClick={() => handleAddToCart(product)} disabled={cartLoading} className="flex-1 rounded bg-indigo-600 px-3 py-2 text-sm font-semibold text-white disabled:opacity-50">Add to Cart</button>
                  <button type="button" onClick={() => toggleWishlist(product)} aria-label="Remove from wishlist" className="rounded border px-3"><FavoriteIcon sx={{ color: '#ef4444' }} /></button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </main>
  );
}
