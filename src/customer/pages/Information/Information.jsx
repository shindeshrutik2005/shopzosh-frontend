import React from 'react';
import { useParams, Link } from 'react-router-dom';

const content = {
  'contact-us': ['Contact Us', 'Official contact information has not been supplied. Please add your support email and phone number before launch.'],
  'privacy-policy': ['Privacy Policy', 'An approved privacy policy has not been supplied. This store sends account, delivery address, cart, order and payment-related data to its backend when you use those features. Publish the business-approved privacy notice before launch.'],
  'terms': ['Terms and Conditions', 'Terms and conditions should be reviewed and added by the business before launch.'],
  'returns': ['Return and Refund Policy', 'No return or refund policy is published yet. Add approved business policy and backend workflow before launch.'],
  'shipping': ['Shipping Information', 'Shipping rates and delivery timelines are not configured.'],
  'support': ['Customer Support', 'Customer support channels have not been supplied.'],
};

export default function Information() {
  const { page } = useParams();
  const [title, body] = content[page] || ['Information', 'This page does not have supplied content yet.'];
  return <main className="mx-auto max-w-4xl px-6 py-16"><h1 className="text-4xl font-bold">{title}</h1><p className="mt-5 text-lg text-gray-600">{body}</p><Link to="/" className="mt-8 inline-block font-semibold text-indigo-600">Return to ShopZosh</Link></main>;
}
