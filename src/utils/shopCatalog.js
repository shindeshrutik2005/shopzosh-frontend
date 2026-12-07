import { kurtaPage1 } from '../Data/mens_kurta';
import { gounsPage1 } from '../Data/categories/gowns';
import { mensJeans } from '../Data/categories/mens_jeans';
import { mensShirts } from '../Data/categories/mens_shirt';
import { lehengaCholi } from '../Data/categories/lehenga_choli';
import { lehngacholiPage2 } from '../Data/categories/lehenga_choli_page2';
import { dressPage1 } from '../Data/categories/dresses';
import { sareePage1 } from '../Data/categories/saree';
import { womensDresses } from '../Data/categories/womens_dress';
import { kurtaPage1 as womensKurtaSets } from '../Data/categories/womens_kurta_set';
import { womensJeans } from '../Data/categories/womens_jeans';
import { womensTops } from '../Data/categories/womens_tops';
import { womensJackets } from '../Data/womens/jackets/products';
import { womensSarees } from '../Data/womens/sarees/products';
import { womensKurtas } from '../Data/womens/kurtas/products';
import { womensSweatshirts } from '../Data/womens/sweatshirts/products';

export const categories = [
  { id: 'gowns', name: 'Gowns', audience: 'Women', route: '/women/clothing/gowns' },
  { id: 'dresses', name: 'Dresses', audience: 'Women', route: '/women/clothing/dresses' },
  { id: 'womens_jeans', name: 'Women Jeans', audience: 'Women', route: '/women/clothing/womens_jeans' },
  { id: 'tops', name: 'Tops', audience: 'Women', route: '/women/clothing/tops' },
  { id: 'lehenga_choli', name: 'Lehenga Choli', audience: 'Women', route: '/women/clothing/lehenga_choli' },
  { id: 'jackets', name: 'Jackets', audience: 'Women', route: '/women/clothing/jackets' },
  { id: 'sarees', name: 'Sarees', audience: 'Women', route: '/women/clothing/sarees' },
  { id: 'kurtas', name: 'Kurtas', audience: 'Women', route: '/women/clothing/kurtas' },
  { id: 'womens_sweatshirts', name: 'Sweatshirts', audience: 'Women', route: '/women/clothing/womens_sweatshirts' },
  { id: 'mens_jackets', name: 'Men Jackets', audience: 'Men', route: '/men/clothing/jackets' },
  { id: 'mens_jeans', name: 'Men Jeans', audience: 'Men', route: '/men/clothing/mens_jeans' },
  { id: 'mens_kurta', name: 'Men Kurta', audience: 'Men', route: '/men/clothing/mens_kurta' },
  { id: 'mens_shirt', name: 'Men Shirts', audience: 'Men', route: '/men/clothing/mens_shirt' },
];

const slug = (value) =>
  String(value || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

export const normalizeProduct = (product, index = 0) => {
  if (!product) return null;
  const category = product.thirdLavelCategory || 'mens_kurta';
  const parsePrice = (value) => {
    if (typeof value === 'number') return value;
    return Number(String(value || '').replace(/[^0-9.]/g, '')) || 0;
  };
  const parseDiscount = (value) => {
    if (typeof value === 'number') return value;
    return Number(String(value || '').replace(/[^0-9.]/g, '')) || 0;
  };
  const rawSizes = Array.isArray(product.size) ? product.size : [];
  const identity = `${category}-${product.brand || ''}-${product.title || ''}-${index}`;
  return {
    ...product,
    id: product.id || slug(identity),
    category,
    imageUrl: product.imageUrl || product.image || '',
    brand: product.brand || 'Brand unavailable',
    title: product.title || product.title2 || 'Product title unavailable',
    color: product.color || 'Not specified',
    discountedPrice: parsePrice(product.discountedPrice ?? product.selling_price ?? product.price),
    price: parsePrice(product.price),
    discountPersent: parseDiscount(product.discountPersent ?? product.disscount),
    size: rawSizes,
  };
};

export const mensKurtaCatalog = kurtaPage1.map(normalizeProduct);

const withCategory = (items, category) =>
  items.map((product, index) => normalizeProduct({ ...product, thirdLavelCategory: category }, index));

const legacySarees = withCategory(
  sareePage1.map((product) => ({
    ...product,
    brand: product.brand || product.title,
    title: product.title2 || product.title,
  })),
  'sarees'
);
const legacyKurtaSets = withCategory(womensKurtaSets, 'kurtas');

export const categoryCatalog = {
  gowns: withCategory(gounsPage1, 'gowns'),
  mens_jackets: [],
  mens_jeans: withCategory(mensJeans, 'mens_jeans'),
  mens_kurta: mensKurtaCatalog,
  mens_shirt: withCategory(mensShirts, 'mens_shirt'),
  lehenga_choli: [
    ...withCategory(lehengaCholi, 'lehenga_choli'),
    ...withCategory(lehngacholiPage2, 'lehenga_choli'),
  ],
  dresses: [
    ...withCategory(dressPage1, 'dresses'),
    ...withCategory(womensDresses, 'dresses'),
  ],
  womens_jeans: withCategory(womensJeans, 'womens_jeans'),
  tops: withCategory(womensTops, 'tops'),
  jackets: withCategory(womensJackets, 'jackets'),
  sarees: [
    ...withCategory(womensSarees, 'sarees'),
    ...legacySarees,
  ],
  kurtas: [
    ...withCategory(womensKurtas, 'kurtas'),
    ...legacyKurtaSets,
  ],
  womens_sweatshirts: withCategory(womensSweatshirts, 'womens_sweatshirts'),
};

export const productCatalog = [
  ...Object.values(categoryCatalog).flat(),
];

export const womenCatalog = Object.entries(categoryCatalog)
  .filter(([category]) => !category.startsWith('mens_'))
  .flatMap(([, products]) => products);

export const getProductsByCategory = (categoryId) =>
  productCatalog.filter((product) => product.category === categoryId);

export const findProductById = (productId) =>
  productCatalog.find((product) => product.id === productId);

export const searchCatalog = (query) => {
  const needle = slug(query);
  if (!needle) return [];
  return productCatalog.filter((product) =>
    slug(`${product.brand} ${product.title} ${product.category} ${product.description || ''}`).includes(needle)
  );
};
