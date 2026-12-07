import { createContext, useContext, useEffect, useState } from 'react';

const ShopContext = createContext(null);

const readWishlist = () => {
  try {
    const storedWishlist = JSON.parse(localStorage.getItem('ecommerce_wishlist') || '[]');
    return Array.isArray(storedWishlist)
      ? storedWishlist.filter((product) => product && /^\d+$/.test(String(product.id)))
      : [];
  } catch {
    return [];
  }
};

export function ShopProvider({ children }) {
  const [wishlist, setWishlist] = useState(readWishlist);

  useEffect(() => {
    localStorage.setItem('ecommerce_wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  const toggleWishlist = (product) => {
    if (!product || !/^\d+$/.test(String(product.id))) return;
    setWishlist((items) => (
      items.some((item) => String(item.id) === String(product.id))
        ? items.filter((item) => String(item.id) !== String(product.id))
        : [...items, product]
    ));
  };

  const isWishlisted = (productId) => (
    wishlist.some((item) => String(item.id) === String(productId))
  );

  return (
    <ShopContext.Provider value={{ wishlist, toggleWishlist, isWishlisted }}>
      {children}
    </ShopContext.Provider>
  );
}

export const useShop = () => useContext(ShopContext);
