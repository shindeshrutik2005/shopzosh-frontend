import { createDemoProduct } from 'file:///D:/Project/ecommerce/src/Data/womens/createDemoProduct.js';

const sizes = ['S', 'M', 'L', 'XL'];

export const womensJackets = [
  createDemoProduct({ id: 'women-jacket-01', category: 'jackets', categoryLabel: 'jacket', title: "Women's Rose Quilted Jacket", imageUrl: '/assets/women/jackets/jackets-01.jpg', sourceImageUrl: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT2LBw5L1mIzSEjOd7eN9yJfwaLqBnoTEhnhwfJsDIFsQ&s=10', color: 'Rose', price: 2499, discountedPrice: 1999, sizeNames: sizes }),
  createDemoProduct({ id: 'women-jacket-02', category: 'jackets', categoryLabel: 'jacket', title: "Women's Blush Padded Jacket", imageUrl: '/assets/women/jackets/jackets-02.png', sourceImageUrl: 'https://gokyo.in/cdn/shop/files/KalpaInsulatedWinterJacket_0_CPinkImage_1.png?v=1790613779&width=1254', color: 'Blush Pink', price: 3999, discountedPrice: 3199, sizeNames: sizes }),
  createDemoProduct({ id: 'women-jacket-03', category: 'jackets', categoryLabel: 'jacket', title: "Women's Olive Hooded Jacket", imageUrl: '/assets/women/jackets/jackets-03.jpg', sourceImageUrl: 'https://ik.imagekit.io/technosport/cms/product/WM16/16404/women-slim-fit-hooded-jacket-ts-flexi-beetle-16404-1.jpg?tr=w-3840,q-75,f-auto,dpr-auto,pr-true', color: 'Olive', price: 2999, discountedPrice: 2399, sizeNames: sizes }),
  createDemoProduct({ id: 'women-jacket-04', category: 'jackets', categoryLabel: 'jacket', title: "Women's Brown Zip Jacket", imageUrl: '/assets/women/jackets/jackets-04.png', sourceImageUrl: 'https://whiteandco.com.au/cdn/shop/files/mock_suede_lifestyle_1_500x.png?v=1782092253', color: 'Brown', price: 3499, discountedPrice: 2799, sizeNames: sizes }),
  createDemoProduct({ id: 'women-jacket-05', category: 'jackets', categoryLabel: 'jacket', title: "Women's Navy Color-Block Hoodie", imageUrl: '/assets/women/jackets/jackets-05.webp', sourceImageUrl: 'https://encrypted-tbn2.gstatic.com/shopping?q=tbn:ANd9GcQcYqROze68rxOsYkj92191aqldzYkfponACx-BGfpb9DaJVNJWSxY2XWPF6o3LJZv_Ah2cPEkN_9bwoXC7IqX8zgYrCG_YErDdQzVbFcCKI8yUZoKwNf9WqcU&usqp=CAc', color: 'Navy and White', price: 2599, discountedPrice: 2079, sizeNames: sizes }),
  createDemoProduct({ id: 'women-jacket-06', category: 'jackets', categoryLabel: 'outerwear', title: "Women's Purple and Green Printed Layer", imageUrl: '/assets/women/jackets/jackets-06.webp', sourceImageUrl: 'https://encrypted-tbn0.gstatic.com/shopping?q=tbn:ANd9GcTEuIL62Mqx-0fmPsz-uTbgdXgC5ihXf60n3aJSLaS2hO9Z-qMu_arg-SXgPll8NAS9uH5XhyB3PTFVDzjJNaDNTSe30GlJZAxyrsws5Lut5yKBuFQGFV8i780&usqp=CAc', color: 'Purple and Green', price: 2199, discountedPrice: 1759, sizeNames: sizes }),
  createDemoProduct({ id: 'women-jacket-07', category: 'jackets', categoryLabel: 'printed look', title: "Women's Olive and Rust Printed Look", imageUrl: '/assets/women/jackets/jackets-07.jpg', sourceImageUrl: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRvAeSvIWIwPcc0HvX_PI1kdnNo4hzUxusgukuk7GAZow&s=10', color: 'Olive and Rust', price: 2799, discountedPrice: 2239, sizeNames: sizes }),
  createDemoProduct({ id: 'women-jacket-08', category: 'jackets', categoryLabel: 'jacket', title: "Women's Multicolor Printed Jacket", imageUrl: '/assets/women/jackets/jackets-08.jpg', sourceImageUrl: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTPUlUiL4hglSsX7B9yV9-jRTUOnyPcSfR0o2oXDBgGpQ&s=10', color: 'Multicolor', price: 2399, discountedPrice: 1919, sizeNames: sizes }),
  createDemoProduct({ id: 'women-jacket-09', category: 'jackets', categoryLabel: 'jacket', title: "Women's Black Zip Jacket", imageUrl: '/assets/women/jackets/jackets-09.jpg', sourceImageUrl: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS37Yt_FtoEfAnqmFe24gZMXBzDt3lnQc7maZNGls1ySA&s=10', color: 'Black', price: 2899, discountedPrice: 2319, sizeNames: sizes }),
  createDemoProduct({ id: 'women-jacket-10', category: 'jackets', categoryLabel: 'jacket', title: "Women's Taupe Hooded Jacket", imageUrl: '/assets/women/jackets/jackets-10.jpg', sourceImageUrl: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS04DKKvoAgzdzyzfqvnpCBQsHIXNELjK4GGORRA3zz8A&s=10', color: 'Taupe', price: 2699, discountedPrice: 2159, sizeNames: sizes }),
  createDemoProduct({ id: 'women-jacket-11', category: 'jackets', categoryLabel: 'jacket', title: "Women's Rust and Blue Printed Jacket", imageUrl: '/assets/women/jackets/jackets-11.jpg', sourceImageUrl: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRiUcl1Wx3lPUfKpVxAXIaW5E286nJoODsxB6wTAPDl_w&s=10', color: 'Rust and Blue', price: 3199, discountedPrice: 2559, sizeNames: sizes }),
].map((product, index) => {
  const descriptions = [
    'Burgundy-toned quilted zip-front jacket with a hood and visible horizontal paneling.',
    'Blush pink quilted jacket with a tall collar, center zip, and visible side pockets.',
    'Olive zip-front jacket with a hood, shown layered over a light top.',
    'Brown collared zip-front jacket with a relaxed shape.',
    'Navy and white color-blocked hooded jacket with a front zip and pockets.',
    'The supplied image shows a purple-and-green printed layer over a light outfit; it does not clearly show a jacket.',
    'The supplied image shows an olive-and-rust patterned top with a long skirt, rather than a jacket.',
    'Multicolor printed jacket shown over a white top and denim jeans.',
    'Black zip-front jacket with a simple collar and visible side pockets.',
    'Taupe zip-front jacket with a high collar and gathered-looking sleeve cuffs.',
    'Rust and blue patterned zip-front jacket shown with denim.',
  ];
  const ratings = [4.4, 4.8, 4.5, 4.2, 4.6, 4.1, 4.3, 4.7, 4.5, 4.2, 4.6];
  const reviewCounts = [28, 41, 32, 19, 37, 12, 16, 25, 34, 21, 29];

  return {
    ...product,
    brand: index === 1 ? 'Gokyo' : 'ShopZosh Studio',
    brandIsSample: index !== 1,
    shortDescription: descriptions[index],
    description: `${descriptions[index]} Brand, rating, review count, prices, sizes, and stock are sample catalog data and must be confirmed before sale.`,
    detailedDescription: `${descriptions[index]} No further product specifications were supplied. Sample catalog values are provided for demonstration only; confirm the brand, rating, reviews, price, sizes, and availability before publishing.`,
    rating: ratings[index],
    reviewCount: reviewCounts[index],
    ratingIsSample: true,
    reviewCountIsSample: true,
  };
});
