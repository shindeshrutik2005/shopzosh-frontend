import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="mt-10 bg-gray-950 text-white">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-6 py-10 md:grid-cols-4">
        <div><h2 className="font-bold">Company</h2><div className="mt-4 space-y-2 text-sm"><Link className="block text-gray-300" to="/company">About Us</Link><Link className="block text-gray-300" to="/company">Our Story</Link><Link className="block text-gray-300" to="/information/contact-us">Contact Us</Link><Link className="block text-gray-300" to="/stores">Stores</Link></div></div>
        <div><h2 className="font-bold">Shop</h2><div className="mt-4 space-y-2 text-sm"><Link className="block text-gray-300" to="/men/clothing/mens_shirt">Men</Link><Link className="block text-gray-300" to="/women/clothing/dresses">Women</Link><Link className="block text-gray-300" to="/wishlist">Wishlist</Link></div></div>
        <div><h2 className="font-bold">Account</h2><div className="mt-4 space-y-2 text-sm"><Link className="block text-gray-300" to="/account/order">Orders</Link><Link className="block text-gray-300" to="/cart">Cart</Link><Link className="block text-gray-300" to="/search">Search</Link></div></div>
        <div><h2 className="font-bold">Information</h2><div className="mt-4 space-y-2 text-sm"><Link className="block text-gray-300" to="/information/privacy-policy">Privacy Policy</Link><Link className="block text-gray-300" to="/information/terms">Terms and Conditions</Link><Link className="block text-gray-300" to="/information/returns">Return and Refund Policy</Link><Link className="block text-gray-300" to="/information/shipping">Shipping Information</Link><Link className="block text-gray-300" to="/information/support">Customer Support</Link></div></div>
      </div>
      <div className="border-t border-gray-800 px-6 py-5 text-center text-sm text-gray-400">&copy; {new Date().getFullYear()} ShopZosh. All rights reserved.</div>
    </footer>
  );
}
