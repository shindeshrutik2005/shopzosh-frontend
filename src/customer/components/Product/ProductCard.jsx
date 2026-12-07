import React from 'react';
import './ProductCard.css';
import { useNavigate } from 'react-router-dom';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import IconButton from '@mui/material/IconButton';
import { useShop } from '../../../context/ShopContext';
import { getProductImageUrl, PRODUCT_IMAGE_FALLBACK } from '../../../utils/productImage';
import { getProductDiscountPercentage } from '../../../utils/productPricing';

	// Displays product image, price and discount.


export default function ProductCard({ product, premium = false, enhancedPriceDisplay = false }) {
  const navigate = useNavigate();
  const { toggleWishlist, isWishlisted } = useShop();
  if (!product) return null;
  const rating = Number(product.rating ?? product.averageRating ?? product.average_rating) || 0;
  const reviewCount = product.reviewCount ?? product.review_count;
  const hasSizeOptions = Array.isArray(product.size) && product.size.length > 0;
  const discountPercentage = getProductDiscountPercentage(product);

  return (
    <article className={`productCard relative transition-all bg-white rounded-lg overflow-hidden border border-gray-100 ${premium ? 'womenProductCard' : 'w-full'}`}>
      <button
        type="button"
        className={`relative h-[20rem] w-full block ${premium ? 'womenProductCard__imageButton' : ''}`}
        onClick={() => navigate(`/product/${product.id}`)}
        aria-label={`View ${product.title}`}
      >
        <img
          className={`h-full w-full ${premium ? 'object-contain' : 'object-cover object-top'} ${premium ? 'womenProductCard__image' : ''}`}
          src={getProductImageUrl(product.imageUrl)}
          alt={product.title}
          onError={(event) => {
            event.currentTarget.onerror = null;
            event.currentTarget.src = PRODUCT_IMAGE_FALLBACK;
          }}
        />
      </button>
      <IconButton
        aria-label={isWishlisted(product.id) ? 'Remove from wishlist' : 'Add to wishlist'}
        onClick={() => toggleWishlist(product)}
        sx={premium
          ? { position: 'absolute', top: 8, right: 8, bgcolor: 'white', boxShadow: '0 2px 8px rgba(0,0,0,.12)' }
          : { position: 'absolute', marginLeft: '-48px', marginTop: '8px', bgcolor: 'white' }}
      >
        {isWishlisted(product.id) ? <FavoriteIcon sx={{ color: '#ef4444' }} /> : <FavoriteBorderIcon />}
      </IconButton>
      <button type="button" className="textPart bg-white p-3 w-full text-left" onClick={() => navigate(`/product/${product.id}`)}>
        <p className="font-bold opacity-60 text-lg">{product.brand}</p>
        <p className="truncate text-xl">{product.title}</p>
        {product.sampleCatalogData && <p className="mt-1 text-xs font-medium text-amber-700">Sample catalog</p>}
        {rating > 0 && (
          <p className="mt-1 text-sm text-amber-700" aria-label={`${rating} out of 5 stars`}>
            ★ {rating.toFixed(1)}{reviewCount != null && <span className="text-gray-500"> ({reviewCount})</span>}
          </p>
        )}
        <div className="flex items-center space-x-2 mt-2">
          {enhancedPriceDisplay ? (
            <>
              <p className="text-[18px] font-bold">₹{product.discountedPrice}</p>
              <p className="text-[16px] text-gray-500 line-through">₹{product.price}</p>
              {discountPercentage > 0 && <p className="text-[16px] font-semibold text-green-600">{discountPercentage}% off</p>}
              {discountPercentage === 0 && <p className="text-[16px] font-semibold text-green-600">0% off</p>}
            </>
          ) : (
            <>
              <p className="text-xl font-semibold">₹{product.discountedPrice}</p>
              <p className="text-lg text-gray-500 line-through">₹{product.price}</p>
              {discountPercentage > 0 && <p className="text-lg font-semibold text-green-600">{discountPercentage}% off</p>}
            </>
          )}
        </div>
      </button>
      <div className="w-full px-3 pb-3">
        <button
          type="button"
          onClick={() => navigate(`/product/${product.id}`)}
          aria-label={hasSizeOptions ? `Choose a size for ${product.title} to add to cart` : `View ${product.title}`}
          className="w-full rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white"
        >
          {hasSizeOptions ? 'Choose size' : 'View product'}
        </button>
      </div>
    </article>
  );
}
