import React, { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import ContentPasteSearchIcon from '@mui/icons-material/ContentPasteSearch';
import { addItemToCart } from '../../../State/Cart/Action';
import { findProducts, findProductsById } from '../../../State/Product/Action';
import { useShop } from '../../../context/ShopContext';
import { useTryBag } from '../../../context/TryBagContext';
import { getProductImageUrl, PRODUCT_IMAGE_FALLBACK } from '../../../utils/productImage';
import { getProductDiscountPercentage } from '../../../utils/productPricing';
import HomeSectionCarousel from '../HomeSectionCarousel/HomeSectionCarousel';
import ProductReviews from './ProductReviews';

const getSizeName = (size) => (
  typeof size === 'string' ? size : size?.name || ''
);

const displayValue = (value) => (
  value === undefined || value === null || value === '' ? '—' : value
);

export default function ProductDetails() {
  const { productId } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const isNumericProductId = /^\d+$/.test(String(productId || ''));
  const productState = useSelector((state) => state.product || {});
  const cartState = useSelector((state) => state.cart || {});
  const product = productState.product
    && String(productState.product.id) === String(productId)
    ? productState.product
    : null;
  const productCategory = typeof product?.category === 'string'
    ? product.category
    : product?.category?.name;
  const relatedCategory = productCategory === 'mens_shirt' ? 'mens_shirts' : productCategory;
  const discountPercentage = product ? getProductDiscountPercentage(product) : 0;
  const { toggleWishlist, isWishlisted } = useShop();
  const { addToTryBag: addTryBag, groups } = useTryBag();
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [addError, setAddError] = useState('');
  const [tryBagError, setTryBagError] = useState('');
  const [tryBagLoading, setTryBagLoading] = useState(false);
  const [requestedRelatedCategory, setRequestedRelatedCategory] = useState('');
  const requestedProductId = useRef('');
  const requestedRelatedCategoryRef = useRef('');

  useEffect(() => {
    setSelectedSize('');
    setQuantity(1);
    setAddError('');
    if (isNumericProductId && requestedProductId.current !== productId) {
      requestedProductId.current = productId;
      dispatch(findProductsById({ productId }));
    }
  }, [dispatch, isNumericProductId, productId]);

  useEffect(() => {
    if (!product || !relatedCategory || requestedRelatedCategoryRef.current === relatedCategory) return;
    requestedRelatedCategoryRef.current = relatedCategory;
    setRequestedRelatedCategory(relatedCategory);
    dispatch(findProducts({ category: relatedCategory, pageNumber: 0, pageSize: 10 }));
  }, [dispatch, product, relatedCategory]);

  useEffect(() => {
    if (location.hash !== '#reviews' || !product) return;
    document.getElementById('product-reviews')?.scrollIntoView({ behavior: 'smooth' });
  }, [location.hash, product]);

  const sizes = Array.isArray(product?.size) ? product.size : [];
  const isSizeAvailable = (size) => (
    typeof size === 'string'
      ? Number(product?.quantity) > 0
      : Number(size?.quantity) > 0
  );
  const availableSizes = sizes.filter(isSizeAvailable);
  const selectedSizeValue = selectedSize?.name || selectedSize;
  const selectedSizeOption = sizes.find(
    (size) => getSizeName(size) === selectedSizeValue,
  );
  const quantityInStock = sizes.length > 0
    ? typeof selectedSizeOption === 'string'
      ? Number(product?.quantity) || 0
      : Number(selectedSizeOption?.quantity) || 0
    : Number(product?.quantity) || 0;
  const hasStock = sizes.length > 0
    ? availableSizes.length > 0
    : Number(product?.quantity) > 0;
  const sizeIsRequired = sizes.length > 0;
  const selectedSizeIsAvailable = !sizeIsRequired || sizes.some(
    (size) => getSizeName(size) === selectedSizeValue && isSizeAvailable(size),
  );

  const handleAddToCart = async () => {
    setAddError('');

    if (!productId || !/^\d+$/.test(String(productId))) {
      setAddError('A valid product ID is required.');
      return;
    }

    const jwt = typeof window !== 'undefined'
      ? window.localStorage.getItem('jwt')
      : null;
    if (!jwt) {
      setAddError('Sign in with your ShopZosh account before adding products to your cart.');
      return;
    }

    if (!hasStock || !selectedSizeIsAvailable || (sizeIsRequired && !selectedSizeValue)) {
      setAddError(sizeIsRequired ? 'Please select an available size.' : 'This product is out of stock.');
      return;
    }

    if (quantity > quantityInStock) {
      setAddError('The selected quantity is not available.');
      return;
    }

    const data = {
      productId: String(product.id ?? productId),
      size: selectedSizeValue || '',
      quantity,
    };
    const result = await dispatch(addItemToCart(data));

    if (result?.success) {
      navigate('/cart');
    } else {
      setAddError(result?.error || 'Unable to add this product to your cart.');
    }
  };

  const handleAddToTryBag = async () => {
    setTryBagError('');
    setTryBagLoading(true);

    if (!productId || !/^\d+$/.test(String(productId))) {
      setTryBagError('A valid product ID is required.');
      setTryBagLoading(false);
      return;
    }

    const jwt = typeof window !== 'undefined'
      ? window.localStorage.getItem('jwt')
      : null;
    if (!jwt) {
      setTryBagError('Sign in with your ShopZosh account before adding products to your Try Bag.');
      setTryBagLoading(false);
      return;
    }

    if (!hasStock || !selectedSizeIsAvailable || (sizeIsRequired && !selectedSizeValue)) {
      setTryBagError(sizeIsRequired ? 'Please select an available size.' : 'This product is out of stock.');
      setTryBagLoading(false);
      return;
    }

    try {
      const tryBagSize = sizeIsRequired ? (selectedSizeValue || '') : 'N/A';
      const result = await addTryBag(product.id ?? productId, tryBagSize);
      if (result?.alreadyExists) {
        setTryBagError('This product with the selected size is already in your Try Bag.');
        setTryBagLoading(false);
        return;
      }
      navigate('/try-and-buy');
    } catch (error) {
      setTryBagError(error.message || 'Unable to add this product to your Try Bag.');
    } finally {
      setTryBagLoading(false);
    }
  };

  if (!product) {
    if (productState.productLoading) {
      return <main className="px-6 py-20 text-center" role="status">Loading product details...</main>;
    }

    return (
      <main className="px-6 py-20 text-center">
        <h1 className="text-2xl font-bold">
          {productState.productError ? 'Unable to load product' : 'Product not found'}
        </h1>
        {!isNumericProductId && (
          <p role="alert" className="mt-3 text-red-600">
            This URL does not identify a product in the backend catalog.
          </p>
        )}
        {isNumericProductId && productState.productError && (
          <p role="alert" className="mt-3 text-red-600">
            {productState.productError}
          </p>
        )}
        <button type="button" className="mt-4 font-semibold text-indigo-600" onClick={() => navigate(-1)}>
          Go back
        </button>
      </main>
    );
  }

  const lastGroup = groups.length > 0 ? groups[groups.length - 1] : null;
  const currentGroupCount = lastGroup && lastGroup.items.length < 5 ? lastGroup.items.length : 0;
  const currentGroupRemaining = 5 - currentGroupCount;

  return (
    <main className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8">
      <button type="button" onClick={() => navigate(-1)} className="mb-6 text-sm font-semibold text-indigo-600">
        ← Back to products
      </button>
      <div className="grid gap-10 lg:grid-cols-2">
        <div className="h-[500px] overflow-hidden rounded-lg border bg-gray-50">
          <img
            className="h-full w-full object-contain"
            src={getProductImageUrl(product.imageUrl)}
            alt={product.title || 'Product image'}
            onError={(event) => {
              event.currentTarget.onerror = null;
              event.currentTarget.src = PRODUCT_IMAGE_FALLBACK;
            }}
          />
        </div>
        <div>
          <p className="font-semibold uppercase tracking-wide text-indigo-600">{displayValue(product.brand)}</p>
          <h1 className="mt-2 text-3xl font-bold text-gray-900">{displayValue(product.title)}</h1>
          {productCategory && (
            <p className="mt-2 text-sm text-gray-500">Category: {productCategory}</p>
          )}
          <div className="mt-5 flex items-center gap-3">
            <span className="text-3xl font-bold">₹{displayValue(product.discountedPrice)}</span>
            <span className="text-lg text-gray-400 line-through">₹{displayValue(product.price)}</span>
            {discountPercentage > 0 && (
              <span className="font-semibold text-green-600">{discountPercentage}% off</span>
            )}
          </div>
          {product.description && <p className="mt-5 text-gray-600">{product.description}</p>}

          {sizes.length > 0 && (
            <div className="mt-8">
              <h2 className="font-semibold">Select size</h2>
              <div className="mt-3 flex flex-wrap gap-3">
                {sizes.map((size) => {
                  const sizeName = getSizeName(size);
                  const sizeAvailable = isSizeAvailable(size);
                  return (
                    <button
                      type="button"
                      key={sizeName}
                      disabled={!sizeAvailable}
                      aria-label={`${sizeName} size${sizeAvailable ? ', available' : ', out of stock'}`}
                      aria-pressed={selectedSizeValue === sizeName}
                      onClick={() => {
                        setSelectedSize(size);
                        setQuantity(1);
                        setAddError('');
                      }}
                      className={`rounded-md border px-5 py-3 text-sm ${
                        selectedSizeValue === sizeName
                          ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                          : sizeAvailable
                            ? 'hover:border-gray-500'
                            : 'cursor-not-allowed bg-gray-100 text-gray-400 line-through'
                      }`}
                    >
                      {sizeName}
                    </button>
                  );
                })}
              </div>
              {availableSizes.length === 0 && (
                <p className="mt-3 text-sm text-red-600">No sizes are currently available.</p>
              )}
            </div>
          )}
          {product.color && (
            <p className="mt-6 text-sm text-gray-600">
              Color: <span className="font-semibold text-gray-900">{product.color}</span>
            </p>
          )}
          <div className="mt-6 flex items-center gap-3">
            <span className="font-semibold">Quantity</span>
            <button type="button" onClick={() => setQuantity((value) => Math.max(1, value - 1))} className="h-9 w-9 rounded border">−</button>
            <span className="w-8 text-center">{quantity}</span>
            <button
              type="button"
              onClick={() => setQuantity((value) => Math.min(quantityInStock, value + 1))}
              disabled={!hasStock || quantity >= quantityInStock}
              className="h-9 w-9 rounded border disabled:opacity-50"
            >
              +
            </button>
          </div>
          {sizeIsRequired && !selectedSizeValue && availableSizes.length > 0 && (
            <p className="mt-4 text-sm text-red-600">Please select a size.</p>
          )}
          {tryBagError && <p role="alert" className="mt-4 text-sm text-red-600">{tryBagError}</p>}
          <div className="mt-8 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={cartState.loading || !hasStock || (sizeIsRequired && (!selectedSizeValue || !selectedSizeIsAvailable))}
              className="rounded-md bg-indigo-600 px-8 py-4 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              {cartState.loading ? 'Adding...' : 'Add to Cart'}
            </button>
            <button type="button" onClick={() => toggleWishlist(product)} className="rounded-md border px-6 py-4 font-semibold">
              {isWishlisted(product.id) ? <FavoriteIcon sx={{ color: '#ef4444', mr: 1 }} /> : <FavoriteBorderIcon sx={{ mr: 1 }} />}
              {isWishlisted(product.id) ? 'Remove from Wishlist' : 'Add to Wishlist'}
            </button>
            <button type="button" onClick={handleAddToTryBag} disabled={tryBagLoading || !hasStock || (sizeIsRequired && (!selectedSizeValue || !selectedSizeIsAvailable))} className="rounded-md border border-indigo-600 bg-indigo-50 px-6 py-4 font-semibold text-indigo-700 disabled:cursor-not-allowed disabled:opacity-50">
              {tryBagLoading ? 'Adding...' : `Add to Try Bag (${currentGroupCount}/5)`}
            </button>
          </div>
        </div>
      </div>
      <ProductReviews productId={product.id} />
      {relatedCategory && (
        <div className="mt-12">
          {requestedRelatedCategory !== relatedCategory || productState.loading ? (
            <p className="py-8 text-center text-sm text-gray-600" role="status">
              Loading related products...
            </p>
          ) : productState.error ? (
            <p className="rounded border border-red-200 bg-red-50 p-4 text-sm text-red-700" role="alert">
              Unable to load related products: {productState.error}
            </p>
          ) : (
            <HomeSectionCarousel
              data={(Array.isArray(productState.products?.content) ? productState.products.content : [])
                .filter((relatedProduct) => String(relatedProduct.id) !== String(product.id))}
              sectionName="Related Products"
            />
          )}
        </div>
      )}
    </main>
  );
}
