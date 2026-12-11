import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Avatar } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { ArrowRightOnRectangleIcon, Bars3Icon, HeartIcon, MagnifyingGlassIcon, ShoppingBagIcon, UserIcon, XMarkIcon } from '@heroicons/react/24/outline';
import ContentPasteIcon from '@mui/icons-material/ContentPaste';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import { useShop } from '../../../context/ShopContext';
import { logout } from '../../../Redux/Auth/Action';
import { useTryBag } from '../../../context/TryBagContext';
import AuthModal from '../Auth/AuthModal';
import SearchBar from './SearchBar';

const menItems = [
  ['Men Jeans', '/men/clothing/mens_jeans'],
  ['Men Kurta', '/men/clothing/mens_kurta'],
  ['Men Shirts', '/men/clothing/mens_shirt'],
  ['Sweaters', '/men/clothing/sweaters'],
  ['T-Shirts', '/men/clothing/t_shirts'],
  ['Jackets', '/men/clothing/jackets'],
  ['Activewear', '/men/clothing/activewear'],
];
const womenItems = [
  ['Gowns', '/women/clothing/gowns'],
  ['Dresses', '/women/clothing/dresses'],
  ['Women Jeans', '/women/clothing/womens_jeans'],
  ['Tops', '/women/clothing/tops'],
  ['Lehenga Choli', '/women/clothing/lehenga_choli'],
  ['Sweaters', '/women/clothing/sweaters'],
  ['T-Shirts', '/women/clothing/t_shirts'],
  ['Jackets', '/women/clothing/jackets'],
  ['Sarees', '/women/clothing/sarees'],
  ['Kurtas', '/women/clothing/kurtas'],
  ['Sweatshirts', '/women/clothing/womens_sweatshirts'],
];

const getUserName = (user) => {
  if (!user || typeof user !== 'object') return '';

  const firstName = typeof user.firstName === 'string' ? user.firstName.trim() : '';
  const lastName = typeof user.lastName === 'string' ? user.lastName.trim() : '';
  const fullName = typeof user.fullName === 'string' ? user.fullName.trim() : '';
  const name = typeof user.name === 'string' ? user.name.trim() : '';
  return fullName || [firstName, lastName].filter(Boolean).join(' ') || name;
};

export default function Navigation() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const authUser = useSelector((state) => state.auth.user);
  const { wishlist } = useShop();
  const { count: tryBagProductCount, groupCount, hasIncompleteGroup } = useTryBag();
  const cartState = useSelector((state) => state.cart || {});
  const cartItems = Array.isArray(cartState.cartItems) ? cartState.cartItems : [];
  const cartCount = new Set(cartItems.map(item => item?.product?.id ?? item?.productId).filter(Boolean)).size;
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menu, setMenu] = useState('');
  const [authOpen, setAuthOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const menuAreaRef = useRef(null);
  const profileMenuRef = useRef(null);
  const userName = getUserName(authUser);
  const userInitial = userName ? userName.charAt(0).toUpperCase() : '';
  const isAuthenticated = Boolean(authUser);

  const go = (path) => {
    navigate(path);
    setMenu('');
    setMobileOpen(false);
    setProfileMenuOpen(false);
  };

  useEffect(() => {
    if (!menu) return undefined;

    const handlePointerDown = (event) => {
      if (!menuAreaRef.current?.contains(event.target)) {
        setMenu('');
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMenu('');
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [menu]);

  useEffect(() => {
    if (!profileMenuOpen) return undefined;

    const handlePointerDown = (event) => {
      if (!profileMenuRef.current?.contains(event.target)) {
        setProfileMenuOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setProfileMenuOpen(false);
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [profileMenuOpen]);

  useEffect(() => {
    if (!isAuthenticated) setProfileMenuOpen(false);
  }, [isAuthenticated]);

  useEffect(() => {
    if (!mobileOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setMobileOpen(false);
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen]);

  return (
    <header className="sticky top-0 z-50 bg-white">
      <div className="flex h-10 items-center justify-center bg-indigo-600 px-4 text-sm font-medium text-white">Free delivery on orders over ₹500</div>
      <nav ref={menuAreaRef} className="border-b border-gray-200 px-4 sm:px-6 lg:px-8" aria-label="Top navigation">
        <div className="flex h-16 items-center">
          <button
            type="button"
            className="mr-3 lg:hidden"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
            aria-controls="mobile-navigation"
            aria-expanded={mobileOpen}
          >
            <Bars3Icon className="h-6 w-6" />
          </button>
          <button type="button" onClick={() => go('/')} className="text-xl font-bold text-indigo-700">ShopZosh</button>
          <div className="ml-10 hidden items-center space-x-8 lg:flex">
            {['women', 'men'].map((name) => (
              <button key={name} type="button" onClick={() => setMenu(menu === name ? '' : name)} className="border-b-2 border-transparent py-6 text-sm font-medium capitalize hover:border-indigo-600 hover:text-indigo-600">{name}</button>
            ))}
            <button type="button" onClick={() => go('/about')} className="py-6 text-sm font-medium hover:text-indigo-600">About</button>
          </div>
          <div className="ml-auto flex items-center space-x-4 sm:space-x-1">
            <SearchBar />
            <button type="button" onClick={() => go('/wishlist')} className="relative p-1 text-gray-500 hover:text-red-500 sm:p-2" aria-label="Wishlist"><HeartIcon className="h-5 w-5 sm:h-6 sm:w-6" /><span className="absolute right-0 top-0 rounded-full bg-red-500 px-1 text-xs text-white">{wishlist.length}</span></button>
            <button type="button" onClick={() => go('/cart')} className="relative p-1 text-gray-500 hover:text-gray-900 sm:p-2" aria-label="Shopping cart"><ShoppingBagIcon className="h-5 w-5 sm:h-6 sm:w-6" /><span className="absolute right-0 top-0 rounded-full bg-indigo-600 px-1 text-xs text-white">{cartCount}</span></button>
            <div ref={profileMenuRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  setMenu('');
                  if (isAuthenticated) {
                    setProfileMenuOpen((open) => !open);
                  } else {
                    setProfileMenuOpen(false);
                    setAuthOpen(true);
                  }
                }}
                className="rounded-full p-1 transition hover:bg-violet-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2"
                aria-label={isAuthenticated ? 'Open profile menu' : 'Sign in'}
                aria-haspopup={isAuthenticated ? 'menu' : undefined}
                aria-expanded={isAuthenticated ? profileMenuOpen : undefined}
              >
                <Avatar
                  sx={{
                    width: { xs: 32, sm: 36 },
                    height: { xs: 32, sm: 36 },
                    bgcolor: userInitial ? '#5b21b6' : '#f3edff',
                    color: userInitial ? '#fff' : '#5b21b6',
                    border: '1px solid',
                    borderColor: userInitial ? '#5b21b6' : '#e5d7ff',
                    fontSize: 15,
                    fontWeight: 700,
                    position: 'relative',
                    '&::after': {
                      content: '""',
                      position: 'absolute',
                      top: -2,
                      right: -2,
                      width: 8,
                      height: 8,
                      backgroundColor: hasIncompleteGroup ? '#ef4444' : 'transparent',
                      borderRadius: '50%',
                      border: '2px solid white',
                      zIndex: 10,
                    },
                  }}
                >
                  {userInitial || <UserIcon className="h-5 w-5" />}
                </Avatar>
              </button>
              {isAuthenticated && profileMenuOpen && (
                <div
                  role="menu"
                  aria-label="Profile menu"
                  className="absolute right-0 top-full z-[60] mt-3 w-56 overflow-hidden rounded-xl border border-gray-100 bg-white py-2 shadow-xl ring-1 ring-black/5"
                >
                  <div className="border-b border-gray-100 px-4 py-3">
                    <p className="truncate text-sm font-semibold text-gray-900">{userName || 'My account'}</p>
                    <p className="mt-0.5 text-xs text-gray-500">
                      ShopZosh account
                    </p>
                  </div>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => go('/account/profile')}
                    className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-gray-700 transition hover:bg-violet-50 hover:text-violet-800"
                  >
                    <UserIcon className="h-5 w-5" />
                    <span>Profile</span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => go('/account/order')}
                    className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-gray-700 transition hover:bg-violet-50 hover:text-violet-800"
                  >
                    <ShoppingBagIcon className="h-5 w-5" />
                    <span>My Orders</span>
                  </button>
                  <div className="my-1 border-t border-gray-100" />
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => go('/try-and-buy')}
                    className={`flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-gray-700 transition hover:bg-violet-50 hover:text-violet-800 relative`}
                  >
                    <ContentPasteIcon className="h-5 w-5" />
                    <span>Try &amp; Buy</span>
                    {groupCount > 0 && (
                      <span className="absolute right-2 top-2 rounded-full bg-red-500 px-1.5 py-0.5 text-xs text-white">{groupCount}</span>
                    )}
                    {hasIncompleteGroup && (
                      <span className="absolute right-4 top-4 w-1.5 h-1.5 rounded-full bg-red-500" />
                    )}
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => go('/my-trials')}
                    className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-gray-700 transition hover:bg-violet-50 hover:text-violet-800"
                  >
                    <LocalShippingIcon className="h-5 w-5" />
                    <span>My Trials</span>
                  </button>
                  <div className="my-1 border-t border-gray-100" />
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      dispatch(logout());
                    }}
                    className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-red-600 transition hover:bg-red-50"
                  >
                    <ArrowRightOnRectangleIcon className="h-5 w-5" />
                    <span>Logout</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
        {menu && (
          <div className="absolute left-0 right-0 border-t border-gray-100 bg-white shadow-xl">
            <div className="mx-auto max-w-5xl px-8 py-8">
              <p className="mb-4 text-sm font-bold uppercase tracking-wide text-gray-500">{menu} categories</p>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {(menu === 'women' ? womenItems : menItems).map(([name, path]) => <button key={path} type="button" onClick={() => go(path)} className="rounded-md px-4 py-3 text-left font-medium hover:bg-indigo-50 hover:text-indigo-700">{name}</button>)}
              </div>
            </div>
          </div>
        )}
      </nav>
      {mobileOpen && (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <button type="button" className="absolute inset-0 bg-black/30" onClick={() => setMobileOpen(false)} aria-label="Close menu" />
          <aside
            id="mobile-navigation"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            className="relative h-full w-80 max-w-[85vw] overflow-y-auto bg-white p-5 shadow-xl"
          >
            <button type="button" className="mb-6" onClick={() => setMobileOpen(false)} aria-label="Close menu"><XMarkIcon className="h-6 w-6" /></button>
            <div className="space-y-6">
              <p className="font-bold">Women</p>{womenItems.map(([name, path]) => <button key={path} type="button" onClick={() => go(path)} className="block w-full py-2 text-left">{name}</button>)}
              <p className="font-bold">Men</p>{menItems.map(([name, path]) => <button key={path} type="button" onClick={() => go(path)} className="block w-full py-2 text-left">{name}</button>)}
              <button type="button" onClick={() => go('/about')} className="block py-2">About</button>
            </div>
          </aside>
        </div>
      )}
      <AuthModal open={authOpen} handleClose={() => setAuthOpen(false)} />
    </header>
  );
}
