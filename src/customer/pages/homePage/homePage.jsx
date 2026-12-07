import React, { useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import MainCarousel from '../../components/HomeCarousel/MainCarousel';
import HomeSectionCarousel from '../../components/HomeSectionCarousel/HomeSectionCarousel';
import { findProducts } from '../../../State/Product/Action';

const getCategoryName = (product) => (
  typeof product.category === 'string'
    ? product.category
    : product.category?.name || ''
).toLowerCase();

const isMenCategory = (category) => /^men(?:s)?(?:[_\s'-]|$)/.test(category);

export const buildHomeSections = (products) => {
  const catalog = Array.isArray(products) ? products : [];
  const menProducts = catalog.filter((product) => isMenCategory(getCategoryName(product)));
  const mostRatedProducts = [...catalog].sort(
    (first, second) => (Number(second.numRatings) || 0) - (Number(first.numRatings) || 0),
  );
  const recentProducts = [...catalog].sort((first, second) => (
    new Date(second.createdAt || 0).getTime() - new Date(first.createdAt || 0).getTime()
  ));
  const womenProductsIn = (term) => catalog.filter((product) => {
    const category = getCategoryName(product);
    return !isMenCategory(category) && category.includes(term);
  });

  return [
    { sectionName: 'Available Products', products: catalog },
    { sectionName: "Men's Collection", products: menProducts },
    { sectionName: 'Most Rated', products: mostRatedProducts },
    { sectionName: 'New Arrivals', products: recentProducts },
    { sectionName: "Women's Jackets", products: womenProductsIn('jacket') },
    { sectionName: "Women's Sarees", products: womenProductsIn('saree') },
    { sectionName: "Women's Kurtas", products: womenProductsIn('kurta') },
    { sectionName: "Women's Sweatshirts", products: womenProductsIn('sweatshirt') },
  ];
};

const HomePage = () => {
  const dispatch = useDispatch();
  const requestedProducts = useRef(false);
  const productState = useSelector((state) => state.product || {});
  const products = Array.isArray(productState.products?.content)
    ? productState.products.content
    : [];
  const sections = buildHomeSections(products);

  useEffect(() => {
    if (requestedProducts.current) return;
    requestedProducts.current = true;
    dispatch(findProducts({ pageNumber: 0, pageSize: 1000 }));
  }, [dispatch]);

  return (
    <div>
      <MainCarousel />
      <div className='space-y-10 px-5 pb-20 pt-6 sm:pt-10 lg:px-10'>
        {productState.error && (
          <p role="alert" className="rounded border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {productState.error}
          </p>
        )}
        {productState.loading && products.length === 0 && (
          <p role="status" className="text-center text-gray-600">Loading products...</p>
        )}
        {sections.map(({ sectionName, products: sectionProducts }) => (
          <HomeSectionCarousel
            key={sectionName}
            data={sectionProducts}
            sectionName={sectionName}
          />
        ))}
      </div>
    </div>
  );
};

export default HomePage;