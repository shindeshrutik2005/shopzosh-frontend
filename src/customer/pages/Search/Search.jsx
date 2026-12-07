import React, { useEffect, useMemo, useRef, useState } from 'react';
import Pagination from '@mui/material/Pagination';
import { useDispatch, useSelector } from 'react-redux';
import { useLocation, useNavigate } from 'react-router-dom';
import { searchProducts } from '../../../State/Product/Action';
import ProductCard from '../../components/Product/ProductCard';
import '../../components/Product/Product.css';
import { getProductDiscountPercentage } from '../../../utils/productPricing';

const DEFAULT_PRICE_RANGE = { minPrice: 0, maxPrice: 10000 };
const EMPTY_PRODUCTS = [];
const STANDARD_COLORS = ['Black', 'White', 'Red', 'Blue', 'Green', 'Pink', 'Yellow', 'Brown', 'Beige', 'Grey', 'Maroon', 'Purple', 'Orange', 'Navy Blue', 'Cream', 'Gold', 'Silver', 'Lavender', 'Peach', 'Teal', 'Wine', 'Olive', 'Multicolor'];
const STANDARD_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'Free Size'];
const FILTER_QUERY_KEYS = [
  'color',
  'colors',
  'size',
  'sizes',
  'price',
  'disccout',
  'disccount',
  'discount',
  'sort',
  'stock',
];

const getProductRating = (product) =>
  Number(product.rating ?? product.averageRating ?? product.average_rating) || 0;

const parsePageNumber = (value) => {
  if (typeof value !== 'string' || !/^\d+$/.test(value)) return 1;
  const page = Number(value);
  return Number.isSafeInteger(page) && page > 0 ? page : 1;
};

const parsePriceRange = (value) => {
  if (!value) return DEFAULT_PRICE_RANGE;
  const parts = value.split('-');
  if (parts.length !== 2 || parts.some((part) => part.trim() === '')) {
    return DEFAULT_PRICE_RANGE;
  }

  const [minPrice, maxPrice] = parts.map(Number);
  if (
    !Number.isSafeInteger(minPrice)
    || !Number.isSafeInteger(maxPrice)
    || minPrice < 0
    || maxPrice < minPrice
  ) {
    return DEFAULT_PRICE_RANGE;
  }

  return { minPrice, maxPrice };
};

const parseDiscount = (params) => {
  const value = ['disccout', 'disccount', 'discount']
    .map((key) => params.get(key))
    .find((entry) => entry !== null && entry !== '');
  const discount = Number(value);
  return Number.isInteger(discount) && discount >= 0 ? discount : 0;
};

const normalizeSort = (value) => {
  if (value === 'low') return 'price_low';
  if (value === 'high') return 'price_high';
  return ['price_low', 'price_high', 'discount', 'rating'].includes(value) ? value : '';
};

const normalizeStock = (value) => {
  if (value === 'in-stock') return 'in_stock';
  if (value === 'out-of-stock') return 'out_of_stock';
  return value === 'in_stock' || value === 'out_of_stock' ? value : '';
};

export default function Search() {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const productState = useSelector((state) => state.product || {});
  const [search, setSearch] = useState('');
  const [brand, setBrand] = useState('');
  const [minimumRating, setMinimumRating] = useState('');
  const [redirecting, setRedirecting] = useState(false);
  const lastRequestKey = useRef('');
  const searchParams = useMemo(() => new URLSearchParams(location.search), [location.search]);
  const initialQuery = searchParams.get('q') || '';
  const hasQuery = initialQuery.trim().length > 0;
  const colorValues = [...searchParams.getAll('color'), ...searchParams.getAll('colors')].filter(Boolean);
  const sizeValues = [...searchParams.getAll('size'), ...searchParams.getAll('sizes')].filter(Boolean);
  const priceRange = parsePriceRange(searchParams.get('price'));
  const discountValue = parseDiscount(searchParams);
  const sortValue = normalizeSort(searchParams.get('sort'));
  const stockValue = normalizeStock(searchParams.get('stock'));
  const currentPage = parsePageNumber(searchParams.get('page'));
  const hasPriceFilter = searchParams.has('price');
  const requestData = {
    query: initialQuery,
    colors: colorValues,
    sizes: sizeValues,
    minPrice: hasPriceFilter ? priceRange.minPrice : undefined,
    maxPrice: hasPriceFilter ? priceRange.maxPrice : undefined,
    minDiscount: discountValue || 0,
    sort: ['price_low', 'price_high'].includes(sortValue) ? sortValue : undefined,
    pageNumber: Math.max(0, currentPage - 1),
    pageSize: 20,
    stock: stockValue || undefined,
  };
  const requestKey = JSON.stringify(requestData);
  const productsResponse = productState.searchProducts;
  const products = Array.isArray(productsResponse?.content) ? productsResponse.content : EMPTY_PRODUCTS;
  const hasProductResponse = Array.isArray(productsResponse?.content);
  const totalPages = Number.isFinite(Number(productsResponse?.totalPages))
    ? Number(productsResponse.totalPages)
    : 0;
  const totalElements = Number.isFinite(Number(productsResponse?.totalElements))
    ? Number(productsResponse.totalElements)
    : products.length;

  useEffect(() => {
    if (initialQuery) {
      setSearch(initialQuery);
    }
  }, [initialQuery]);

  useEffect(() => {
    if (!hasQuery) return;
    if (lastRequestKey.current === requestKey) return;
    lastRequestKey.current = requestKey;
    dispatch(searchProducts(JSON.parse(requestKey)));
  }, [dispatch, requestKey, hasQuery]);

  // Category redirection: if all products belong to same gender+category, redirect to category page
  useEffect(() => {
    if (!hasQuery || redirecting || productState.loading || !hasProductResponse) return;
    if (products.length === 0) return;

    // Get unique category hierarchies from products
    const hierarchies = new Set();
    products.forEach((product) => {
      const cat = product.category;
      if (cat && cat.parentCategory && cat.parentCategory.parentCategory) {
        const gender = cat.parentCategory.parentCategory.name; // men or women
        const parentCategory = cat.parentCategory.name; // clothing
        const subCategory = cat.name; // men_jeans, women_dress, etc.
        hierarchies.add(`${gender}/${parentCategory}/${subCategory}`);
      }
    });

    // If exactly one hierarchy and it's a valid category page, redirect
    if (hierarchies.size === 1) {
      const hierarchy = Array.from(hierarchies)[0];
      const [gender, parentCategory, subCategory] = hierarchy.split('/');
      if ((gender === 'men' || gender === 'women') && parentCategory === 'clothing') {
        // Check if this is a leaf category (level 3)
        const sampleProduct = products[0];
        if (sampleProduct.category?.level === 3) {
          setRedirecting(true);
          navigate(`/${gender}/clothing/${subCategory}`, { replace: true });
        }
      }
    }
  }, [products, hasQuery, hasProductResponse, productState.loading, navigate, redirecting]);

  useEffect(() => {
    if (!hasQuery) return;
    const params = new URLSearchParams(location.search);
    if (params.get('page') !== String(currentPage)) {
      params.delete('page');
      params.set('page', String(currentPage));
    }
    const nextSearch = params.toString();
    const currentSearch = location.search.startsWith('?')
      ? location.search.slice(1)
      : location.search;
    if (nextSearch !== currentSearch) {
      navigate({ search: nextSearch ? `?${nextSearch}` : '' }, { replace: true });
    }
  }, [currentPage, location.search, navigate, hasQuery]);

  const previousProductsResponse = useRef(productsResponse);
  useEffect(() => {
    if (!hasQuery) return;
    if (productsResponse === previousProductsResponse.current) return;
    previousProductsResponse.current = productsResponse;

    if (productState.loading || productState.error) return;
    if ((totalPages === 0 && currentPage > 1) || (totalPages > 0 && currentPage > totalPages)) {
      const params = new URLSearchParams(location.search);
      params.set('page', '1');
      navigate({ search: `?${params.toString()}` }, { replace: true });
    }
  }, [
    currentPage,
    location.search,
    navigate,
    productState.error,
    productState.loading,
    productsResponse,
    totalPages,
    hasQuery,
  ]);

  const updateQuery = (updates) => {
    const params = new URLSearchParams(location.search);
    Object.entries(updates).forEach(([queryKey, value]) => {
      if (value === null || value === undefined || value === '') {
        params.delete(queryKey);
      } else {
        params.set(queryKey, String(value));
      }
    });
    params.set('page', '1');
    const nextSearch = `?${params.toString()}`;
    if (nextSearch !== location.search) navigate({ search: nextSearch });
  };

  const changeFilterQuery = (queryKey, value, aliases = []) => {
    const updates = aliases.reduce((result, alias) => ({ ...result, [alias]: null }), {});
    updates[queryKey] = value;
    updateQuery(updates);
  };

  const resetPage = () => updateQuery({});
  const handlePaginationChange = (event, value) => {
    const selectedPage = Number(value);
    if (!Number.isSafeInteger(selectedPage) || selectedPage < 1) return;
    const params = new URLSearchParams(location.search);
    params.set('page', String(selectedPage));
    const nextSearch = `?${params.toString()}`;
    if (nextSearch !== location.search) navigate({ search: nextSearch });
  };

  const hasRatings = products.some((product) => getProductRating(product) > 0);
  const color = colorValues[0] || '';
  const size = sizeValues[0] || '';

  const filtered = useMemo(() => {
    let result = products.filter((product) => {
      const matchesBrand = !brand || product.brand === brand;
      const matchesRating = !minimumRating || getProductRating(product) >= Number(minimumRating);
      const matchesDiscount = !discountValue
        || getProductDiscountPercentage(product) >= discountValue;
      const matchesColor = !color
        || (product.color && product.color.toLowerCase() === color.toLowerCase());
      const matchesSize = !size
        || (Array.isArray(product.size)
          && product.size.some((entry) => {
            const entryName = typeof entry === 'string' ? entry : entry?.name;
            const entryQty = typeof entry === 'string' ? 0 : Number(entry?.quantity);
            return entryName && entryName.toLowerCase() === size.toLowerCase() && entryQty > 0;
          }));
      return matchesBrand && matchesRating && matchesDiscount && matchesColor && matchesSize;
    });
    if (sortValue === 'discount') {
      result = [...result].sort(
        (a, b) => getProductDiscountPercentage(b) - getProductDiscountPercentage(a),
      );
    }
    if (sortValue === 'rating') {
      result = [...result].sort((a, b) => getProductRating(b) - getProductRating(a));
    }
    return result;
  }, [products, brand, sortValue, minimumRating, discountValue, color, size]);

  const brands = [...new Set([...products.map((item) => item.brand), brand].filter(Boolean))];
  const productColors = [...new Set([...products.map((item) => item.color), ...colorValues].filter(Boolean))];
  const colors = [...productColors, ...STANDARD_COLORS.filter((c) => !productColors.includes(c))];
  const productSizes = [...new Set([
    ...products.flatMap((item) => (Array.isArray(item.size)
      ? item.size.map((entry) => (
        typeof entry === 'string'
          ? entry
          : Number(entry?.quantity) > 0 ? entry?.name : ''
      ))
      : [])),
    ...sizeValues,
  ].filter(Boolean))];
  const sizes = [...productSizes, ...STANDARD_SIZES.filter((s) => !productSizes.includes(s))];
  const minimumDiscount = discountValue ? String(discountValue) : '';
  const availability = stockValue === 'in_stock'
    ? 'in-stock'
    : stockValue === 'out_of_stock' ? 'out-of-stock' : '';
  const sort = sortValue;
  const priceCap = !searchParams.has('price')
    ? ''
    : String(priceRange.maxPrice);
  const clearFilters = () => {
    setSearch('');
    setBrand('');
    setMinimumRating('');
    const params = new URLSearchParams(location.search);
    FILTER_QUERY_KEYS.forEach((queryKey) => params.delete(queryKey));
    params.set('page', '1');
    const nextSearch = `?${params.toString()}`;
    if (nextSearch !== location.search) navigate({ search: nextSearch });
  };

  const pageTitle = hasQuery ? `Search results for &ldquo;${initialQuery}&rdquo;` : 'Search products';

  return (
    <main className="mx-auto max-w-[1536px] px-4 pb-16 pt-20 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b py-8">
        <div>
          <p className="text-sm text-gray-500">Search</p>
          <h1 className="text-3xl font-bold text-gray-900" dangerouslySetInnerHTML={{ __html: pageTitle }} />
        </div>
        {hasQuery && (
          <p className="text-sm text-gray-600">Showing {filtered.length} of {totalElements} products</p>
        )}
      </div>
      <div className="mt-6 product-grid-layout">
        <aside className="product-filters-sidebar">
          <input className="w-full border rounded px-3 py-2" value={search} onChange={(e) => { setSearch(e.target.value); resetPage(); }} placeholder="Search products" />
          <label className="block text-sm font-medium">Brand<select className="mt-1 w-full border rounded px-2 py-2" value={brand} onChange={(e) => { setBrand(e.target.value); resetPage(); }}><option value="">All brands</option>{brands.filter(Boolean).map((item) => <option key={item}>{item}</option>)}</select></label>
          <label className="block text-sm font-medium">Color<select className="mt-1 w-full border rounded px-2 py-2" value={color} onChange={(e) => changeFilterQuery('color', e.target.value, ['colors'])}><option value="">All colors</option>{colors.map((item) => <option key={item}>{item}</option>)}</select></label>
          <label className="block text-sm font-medium">Size<select className="mt-1 w-full border rounded px-2 py-2" value={size} onChange={(e) => changeFilterQuery('size', e.target.value, ['sizes'])}><option value="">All sizes</option>{sizes.map((item) => <option key={item}>{item}</option>)}</select></label>
          <label className="block text-sm font-medium">
            Price up to <span className="font-normal text-gray-500">₹{priceCap === '' ? DEFAULT_PRICE_RANGE.maxPrice : priceCap}</span>
            <input
              className="mt-2 w-full accent-indigo-600"
              type="range"
              min="0"
              max={DEFAULT_PRICE_RANGE.maxPrice}
              step="100"
              value={Math.min(priceCap === '' ? DEFAULT_PRICE_RANGE.maxPrice : Number(priceCap), DEFAULT_PRICE_RANGE.maxPrice)}
              onChange={(event) => changeFilterQuery('price', `0-${event.target.value}`)}
              aria-label="Maximum selling price"
            />
          </label>
          <label className="block text-sm font-medium">Discount
            <select className="mt-1 w-full border rounded px-2 py-2" value={minimumDiscount} onChange={(event) => changeFilterQuery('discount', event.target.value, ['disccout', 'disccount'])}>
              <option value="">Any discount</option>
              {[10, 20, 30, 40, 50].map((value) => <option key={value} value={value}>{value}% and above</option>)}
            </select>
          </label>
          {hasRatings && (
            <label className="block text-sm font-medium">Rating
              <select className="mt-1 w-full border rounded px-2 py-2" value={minimumRating} onChange={(event) => { setMinimumRating(event.target.value); resetPage(); }}>
                <option value="">Any rating</option>
                <option value="4">4★ and above</option>
                <option value="3">3★ and above</option>
              </select>
            </label>
          )}
          <label className="block text-sm font-medium">Availability
            <select className="mt-1 w-full border rounded px-2 py-2" value={availability} onChange={(event) => changeFilterQuery('stock', event.target.value === 'in-stock' ? 'in_stock' : event.target.value === 'out-of-stock' ? 'out_of_stock' : '')}>
              <option value="">All products</option>
              <option value="in-stock">In stock</option>
              <option value="out-of-stock">Out of stock</option>
            </select>
          </label>
          <label className="block text-sm font-medium">Sort<select className="mt-1 w-full border rounded px-2 py-2" value={sort} onChange={(e) => changeFilterQuery('sort', e.target.value)}><option value="">Recommended</option><option value="price_low">Price: Low to High</option><option value="price_high">Price: High to Low</option><option value="discount">Highest discount</option>{hasRatings && <option value="rating">Top rated</option>}</select></label>
          <button type="button" onClick={clearFilters} className="text-sm font-semibold text-indigo-600">Clear filters</button>
        </aside>
        <section className="min-w-0">
          {!hasQuery && (
            <div className="py-16 text-center">
              <p className="text-lg text-gray-600">Search for products, brands and more</p>
              <p className="mt-2 text-sm text-gray-400">Enter a keyword to start searching</p>
            </div>
          )}
          {hasQuery && productState.error && (
            <p role="alert" className="rounded border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {productState.error}
            </p>
          )}
          {hasQuery && (productState.loading || !hasProductResponse) && !productState.error && (
            <p role="status" className="py-10 text-center text-gray-600">Loading products...</p>
          )}
          {hasQuery && !productState.loading && filtered.length === 0 && (
            <p className="py-8 text-center text-gray-600">No products found for &ldquo;{initialQuery}&rdquo;.</p>
          )}
          {filtered.length > 0 && (
            <div className="product-cards-grid">
              {filtered.map((item) => (
                <div key={item.id} className="product-card-wrapper">
                  <ProductCard product={item} />
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
      {hasQuery && totalPages > 1 && (
        <div className="mt-10 flex justify-center">
          <Pagination
            count={totalPages}
            page={Math.min(currentPage, totalPages)}
            color="secondary"
            onChange={handlePaginationChange}
          />
        </div>
      )}
    </main>
  );
}