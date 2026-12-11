import React from 'react';
import { Link } from 'react-router-dom';

const socialLinks = [
  { name: 'Instagram', href: 'https://www.instagram.com/', icon: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-6 h-6">
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.51" />
    </svg>
  )},
  { name: 'Facebook', href: 'https://www.facebook.com/', icon: (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  )},
  { name: 'YouTube', href: 'https://www.youtube.com/', icon: (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
  )},
  { name: 'WhatsApp', href: 'https://www.whatsapp.com/', icon: (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.454.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.472.099-.174.05-.372-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.372-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.263.489 1.694.625.712.227 1.36.194 1.871.18.257-.006.52-.125.792-.372.135-.237.198-.522.18-.7-.018-.173-.272-.488-.49-1.062-.224-.556-.435-1.055-.495-1.18-.06-.125-.18-.18-.198-.198l-.273-.099c-.18-.05-.387-.14-.556-.248-.16-.108-.32-.208-.48-.3-.16-.1-.34-.198-.51-.273-.18-.08-.47-.18-.65-.198z" />
    </svg>
  )},
];

const serviceFeatures = [
  { icon: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-7 h-7">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <path d="M9 12l2 2 4-4" />
    </svg>
  ), title: 'Secure Payments' },
  { icon: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-7 h-7">
      <path d="M21 15.3435L18.3389 14.2071C17.8341 14.0321 17.3769 14.2229 17.0869 14.6102L15.5142 16.6613C15.1122 17.1788 14.4924 17.3935 13.9777 17.2197L11.9507 16.6813C11.2685 16.4533 10.6159 16.7735 10.2867 17.2348L7.54401 18.8165C7.09752 19.1193 6.5435 18.9739 6.24335 18.4856L4.61805 15.8059C3.97682 14.7513 4.13762 13.5279 5.00686 12.8378L8.28794 10.0085C9.09843 9.36799 10.1999 9.10982 11.1899 9.38605L13.9428 10.108C15.1752 10.442 16.2842 10.197 16.8359 9.6396L19.468 8.06457C20.4433 7.54444 21.0317 6.11292 19.9775 5.24308C18.8891 4.34825 17.4052 4.20309 16.4287 4.72549L14.4419 5.40785C13.5577 5.88114 12.8958 6.58295 12.5376 7.38132L11.4396 9.88629C11.0002 10.8503 11.085 11.8861 11.6321 12.7213L12.6698 14.4072C13.3978 15.5572 14.4156 16.2485 15.5079 16.2256L18.8405 16.0773C19.3542 16.0654 19.8177 15.6982 19.9825 15.1835L21.3944 13.0773C21.6257 12.6784 21.4577 12.1936 20.9888 11.9232L19.454 10.9082C18.9641 10.6272 18.4243 10.8035 18.1239 11.2082L15.7716 12.9714C15.5172 13.2828 15.4255 13.6819 15.5409 14.063L16.3911 16.8855C16.5578 17.4319 16.9979 17.8781 17.539 17.9834L20.6979 18.3806C21.5072 18.5412 22.1207 17.3528 21.5503 16.5898L21 15.3435Z" strokeWidth="1.5"/>
      <path d="M13.5 14.5L10.5 11.5" strokeWidth="1.5"/>
      <path d="M10.5 14.5L13.5 11.5" strokeWidth="1.5"/>
    </svg>
  ), title: 'Free Delivery Above ₹500' },
  { icon: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-7 h-7">
      <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
      <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
      <line x1="12" y1="19" x2="12" y2="22" />
      <path d="M8 22h8" />
      <path d="M12 16a2 2 0 0 1-2-2V9" />
    </svg>
  ), title: 'Customer Support' },
];

export default function Footer() {
  return (
    <footer className="mt-10 bg-gray-950 text-white">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-6 py-10 md:grid-cols-4">
        <div><h2 className="font-bold">Company</h2><div className="mt-4 space-y-2 text-sm"><Link className="block text-gray-300" to="/company">About Us</Link><Link className="block text-gray-300" to="/company">Our Story</Link><Link className="block text-gray-300" to="/information/contact-us">Contact Us</Link><Link className="block text-gray-300" to="/stores">Stores</Link></div></div>
        <div><h2 className="font-bold">Shop</h2><div className="mt-4 space-y-2 text-sm"><Link className="block text-gray-300" to="/men/clothing/mens_shirt">Men</Link><Link className="block text-gray-300" to="/women/clothing/dresses">Women</Link><Link className="block text-gray-300" to="/wishlist">Wishlist</Link></div></div>
        <div><h2 className="font-bold">Account</h2><div className="mt-4 space-y-2 text-sm"><Link className="block text-gray-300" to="/account/order">Orders</Link><Link className="block text-gray-300" to="/cart">Cart</Link><Link className="block text-gray-300" to="/search">Search</Link></div></div>
        <div><h2 className="font-bold">Information</h2><div className="mt-4 space-y-2 text-sm"><Link className="block text-gray-300" to="/information/privacy-policy">Privacy Policy</Link><Link className="block text-gray-300" to="/information/terms">Terms and Conditions</Link><Link className="block text-gray-300" to="/information/returns">Return and Refund Policy</Link><Link className="block text-gray-300" to="/information/shipping">Shipping Information</Link><Link className="block text-gray-300" to="/information/support">Customer Support</Link></div></div>
      </div>
      
      <div className="border-t border-gray-800 px-6 py-6">
        <div className="text-center mb-6">
          <h3 className="font-semibold text-white mb-4">FOLLOW US</h3>
          <div className="flex justify-center gap-6">
            {socialLinks.map((social) => (
              <a
                key={social.name}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center text-gray-300 hover:text-white transition-all duration-300 hover:scale-110 hover:bg-gray-700"
                aria-label={social.name}
              >
                {social.icon}
              </a>
            ))}
          </div>
        </div>
        
        <div className="border-t border-gray-800 my-4" />
        
        <div className="grid grid-cols-3 gap-4 max-w-4xl mx-auto text-center">
          {serviceFeatures.map((feature, index) => (
            <div key={index} className="flex flex-col items-center gap-2">
              <div className="w-12 h-12 rounded-full bg-gray-800 flex items-center justify-center text-[#d8b4fe] hover:text-white hover:bg-gray-700 transition-all duration-300">
                {feature.icon}
              </div>
              <span className="text-sm text-white font-medium">{feature.title}</span>
            </div>
          ))}
        </div>
      </div>
      
      <div className="border-t border-gray-800 px-6 py-4 text-center text-sm text-gray-400">&copy; {new Date().getFullYear()} ShopZosh. All rights reserved.</div>
    </footer>
  );
}