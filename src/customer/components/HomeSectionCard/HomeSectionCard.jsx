import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useShop } from '../../../context/ShopContext';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import IconButton from '@mui/material/IconButton';
import { getProductImageUrl, PRODUCT_IMAGE_FALLBACK } from '../../../utils/productImage';
import { getProductDiscountPercentage } from '../../../utils/productPricing';

const HomeSectionCard = ({ product }) => {
    const navigate = useNavigate();
    const { toggleWishlist, isWishlisted } = useShop();
    const hasSizeOptions = Array.isArray(product?.size) && product.size.length > 0;
    const discountPercentage = getProductDiscountPercentage(product);
    return (
        <article className='relative flex flex-col items-center bg-white rounded-lg shadow-lg overflow-hidden w-[15rem] mx-3'>
            <button type="button" className='h-[13rem] w-[10rem]' onClick={() => navigate(`/product/${product.id}`)} aria-label={`View ${product.title}`}>
                <img className='object-cover object-top w-full h-full' src={getProductImageUrl(product.imageUrl)} alt={product.title || 'Product image'} onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = PRODUCT_IMAGE_FALLBACK; }} />
            </button>
            <IconButton aria-label="Toggle wishlist" onClick={() => toggleWishlist(product)} sx={{ position: 'absolute', right: 8, top: 8, bgcolor: 'white' }}>
                {isWishlisted(product.id) ? <FavoriteIcon sx={{ color: '#ef4444' }} /> : <FavoriteBorderIcon />}
            </IconButton>
            <button type="button" className='p-4 text-left w-full' onClick={() => navigate(`/product/${product.id}`)}>
                <h3 className='text-lg font-medium'>{product.brand}</h3>
                <p className='mt-2 text-sm text-gray-500 truncate'>{product.title}</p>
                <div className='mt-2 flex flex-wrap items-center gap-x-2 gap-y-1'>
                    <p className='font-semibold'>₹{product.discountedPrice}</p>
                    {product.price != null && <p className='text-sm text-gray-400 line-through'>₹{product.price}</p>}
                    {discountPercentage > 0 && <p className='text-sm font-semibold text-green-600'>{discountPercentage}% off</p>}
                </div>
                {product.sampleCatalogData && <p className='mt-1 text-xs font-medium text-amber-700'>Sample catalog</p>}
            </button>
            <div className="w-full px-4 pb-4">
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
};

export default HomeSectionCard;