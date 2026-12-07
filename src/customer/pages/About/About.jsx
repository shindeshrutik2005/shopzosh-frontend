import React from 'react';
import { Link } from 'react-router-dom';

const sections = [
  {
    id: 'our-story',
    title: 'About ShopZosh',
    subtitle: 'Our Story',
    body: [
      'ShopZosh is a fashion e-commerce shopping platform built to bring style, convenience, and quality to every customer.',
      'Our purpose is simple: to make it easy for men and women to discover and buy clothing that matches their personal taste — from everyday essentials to special-occasion pieces.',
      'We aim to provide a smooth, trustworthy shopping experience where customers can browse curated collections, compare options, and place orders with confidence.',
    ],
  },
  {
    id: 'mission-vision',
    title: 'Our Mission & Vision',
    subtitle: 'What Drives Us',
    mission:
      'To make quality fashion accessible to everyone by offering a curated, easy-to-navigate online shopping experience that puts the customer first.',
    vision:
      'To become a trusted fashion destination where every shopper finds styles they love, backed by reliable service and clear, honest communication.',
    values: [
      'Customer-first service',
      'Quality you can trust',
      'Simple, transparent shopping',
      'Style for every occasion',
    ],
  },
  {
    id: 'our-journey',
    title: 'Our Journey',
    subtitle: 'Milestones',
    body:
      'ShopZosh began as an idea to simplify online fashion shopping. As the platform grows, this timeline will reflect real milestones — from the first product listing to the first customer order and beyond.',
    milestonePlaceholder:
      'Specific founding dates, launch milestones, and business achievements have not been supplied. This section will be updated with verified information as it becomes available.',
  },
  {
    id: 'our-team',
    title: 'Meet Our Team',
    subtitle: 'The People Behind ShopZosh',
    body:
      'ShopZosh is built and run by a small team focused on making fashion shopping easier for everyone.',
    teamPlaceholder:
      'Team member names, roles, and photographs have not been supplied. This section will be updated with genuine team information when available.',
  },
  {
    id: 'store-location',
    title: 'Our Store & Location',
    subtitle: 'Where to Find Us',
    body:
      'ShopZosh operates as an online fashion storefront. Customers can browse and shop from our Men\'s and Women\'s collections through this website.',
    storePlaceholder:
      'Physical store address, map location, and operating hours have not been provided. There is currently no verified physical retail location associated with ShopZosh.',
  },
  {
    id: 'contact-us',
    title: 'Contact Us',
    subtitle: 'Get in Touch',
    body:
      'Have a question about an order, a product, or our service? We are here to help.',
    contactPlaceholder:
      'Business phone number, email address, and contact details have not been supplied. A working contact form will be added when the backend integration is ready.',
  },
];

const customerServiceTopics = [
  {
    title: 'Order Assistance',
    body: 'Questions about placing, tracking, or managing an order on ShopZosh.',
  },
  {
    title: 'Delivery & Shipping',
    body: 'Inquiries about delivery timelines, shipping locations, and order status.',
  },
  {
    title: 'Returns & Refunds',
    body: 'Help with product returns, exchange requests, and refund processing.',
  },
  {
    title: 'Payment Queries',
    body: 'Questions about payment methods, failed transactions, and refunds.',
  },
  {
    title: 'Product Questions',
    body: 'Inquiries about sizing, materials, availability, and product details.',
  },
  {
    title: 'Support Availability',
    body: 'Customer support working hours and response times have not been specified.',
  },
];

const helpfulLinks = [
  { name: 'FAQs', href: '#' },
  { name: 'Shipping & Delivery Policy', href: '/information/shipping' },
  { name: 'Returns & Refunds Policy', href: '/information/returns' },
  { name: 'Privacy Policy', href: '/information/privacy-policy' },
  { name: 'Terms & Conditions', href: '/information/terms' },
  { name: 'Order Assistance', href: '/information/support' },
];

const socialLinks = [
  { name: 'Instagram', href: '#', icon: 'camera' },
  { name: 'Facebook', href: '#', icon: 'share' },
  { name: 'Twitter', href: '#', icon: 'message-circle' },
];

export default function About() {
  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      {/* Header */}
      <section className="text-center mb-16">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-indigo-600 text-indigo-600 text-sm font-semibold mb-4">
          <span>ShopZosh</span>
        </div>
        <h1 className="text-4xl font-bold text-gray-900 mb-4">About ShopZosh</h1>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          Fashion made simple — discover style that fits your life.
        </p>
      </section>

      {/* About ShopZosh / Our Story */}
      <section id="our-story" className="mb-16">
        <h2 className="text-3xl font-bold text-gray-900 mb-3">About ShopZosh</h2>
        <h3 className="text-xl font-semibold text-indigo-600 mb-4">Our Story</h3>
        <div className="prose prose-lg text-gray-600 max-w-none">
          {sections[0].body.map((para, i) => (
            <p key={i} className="mb-4 leading-relaxed">
              {para}
            </p>
          ))}
        </div>
      </section>

      {/* Mission & Vision */}
      <section id="mission-vision" className="mb-16 bg-gray-50 rounded-xl p-8 sm:p-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-3">Our Mission</h2>
            <p className="text-gray-600 leading-relaxed mb-4">
              {sections[1].mission}
            </p>
          </div>
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-3">Our Vision</h2>
            <p className="text-gray-600 leading-relaxed mb-4">
              {sections[1].vision}
            </p>
          </div>
        </div>
        <div className="mt-8">
          <h3 className="text-xl font-semibold text-indigo-600 mb-3">Our Values</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {sections[1].values.map((value, i) => (
              <div key={i} className="rounded-lg border p-4 text-center">
                <span className="text-sm font-medium text-gray-600">{value}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Our Journey */}
      <section id="our-journey" className="mb-16">
        <h2 className="text-3xl font-bold text-gray-900 mb-3">Our Journey</h2>
        <div className="prose prose-lg text-gray-600 max-w-none">
          <p className="mb-4">{sections[2].body}</p>
        </div>
        <div className="rounded-lg border border-gray-200 p-6 bg-gray-50">
          <h4 className="font-semibold text-gray-900 mb-2">Milestones</h4>
          <p className="text-sm text-gray-500">
            {sections[2].milestonePlaceholder}
          </p>
        </div>
      </section>

      {/* Meet Our Team */}
      <section id="our-team" className="mb-16">
        <h2 className="text-3xl font-bold text-gray-900 mb-3">Meet Our Team</h2>
        <p className="text-gray-600 mb-6">
          {sections[3].body}
        </p>
        <div className="rounded-lg border border-gray-200 p-6 bg-gray-50">
          <h4 className="font-semibold text-gray-900 mb-2">Team</h4>
          <p className="text-sm text-gray-500">
            {sections[3].teamPlaceholder}
          </p>
        </div>
      </section>

      {/* Our Store & Location */}
      <section id="store-location" className="mb-16">
        <h2 className="text-3xl font-bold text-gray-900 mb-3">Our Store &amp; Location</h2>
        <div className="prose prose-lg text-gray-600 max-w-none">
          <p className="mb-4">{sections[4].body}</p>
        </div>
        <div className="rounded-lg border border-gray-200 p-6 bg-gray-50">
          <h4 className="font-semibold text-gray-900 mb-2">Physical Store</h4>
          <p className="text-sm text-gray-500">
            {sections[4].storePlaceholder}
          </p>
        </div>
      </section>

      {/* Contact Us */}
      <section id="contact-us" className="mb-16">
        <h2 className="text-3xl font-bold text-gray-900 mb-3">Contact Us</h2>
        <div className="prose prose-lg text-gray-600 max-w-none">
          <p className="mb-4">{sections[5].body}</p>
        </div>
        <div className="rounded-lg border border-gray-200 p-6 bg-gray-50">
          <h4 className="font-semibold text-gray-900 mb-2">Reach Us</h4>
          <p className="text-sm text-gray-500">
            {sections[5].contactPlaceholder}
          </p>
        </div>
      </section>

      {/* Customer Service */}
      <section id="customer-service" className="mb-16 bg-gray-50 rounded-xl p-8 sm:p-12">
        <h2 className="text-3xl font-bold text-gray-900 mb-3">Customer Service</h2>
        <p className="text-gray-600 mb-8 max-w-xl">
          Get help with orders, delivery, returns, payments, and product questions.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {customerServiceTopics.map((topic, i) => (
            <div key={i} className="rounded-lg border p-4 bg-white">
              <h4 className="font-semibold text-gray-900 mb-2">{topic.title}</h4>
              <p className="text-sm text-gray-600">{topic.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Shopping Help & Important Links */}
      <section id="shopping-help" className="mb-16">
        <h2 className="text-3xl font-bold text-gray-900 mb-3">Shopping Help &amp; Important Links</h2>
        <p className="text-gray-600 mb-6">
          Find answers to common questions and access our policies.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {helpfulLinks.map((link, i) => (
            <a
              key={i}
              href={link.href}
              className="block rounded-lg border p-4 text-center hover:bg-gray-50 transition"
            >
              <span className="text-sm font-medium text-gray-900">{link.name}</span>
            </a>
          ))}
        </div>
      </section>

      {/* Social Media & Closing */}
      <section id="social" className="mb-12 border-t border-gray-200 pt-12 text-center">
        <h2 className="text-3xl font-bold text-gray-900 mb-4">Follow ShopZosh</h2>
        <div className="flex justify-center gap-4 mb-8">
          {socialLinks.map((social, i) => (
            <a
              key={i}
              href={social.href}
              className="w-10 h-10 rounded-full border flex items-center justify-center text-gray-600 hover:bg-indigo-600 hover:text-white transition"
            >
              <span className="text-sm">{social.icon}</span>
            </a>
          ))}
        </div>
        <div className="prose text-gray-600 max-w-none mx-auto">
          <p className="mb-4">
            Explore our collections and find your next favorite outfit.
          </p>
          <div className="flex justify-center gap-4">
            <Link
              to="/men/clothing/mens_shirt"
              className="px-6 py-3 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition"
            >
              Shop Men\'s Collection
            </Link>
            <Link
              to="/women/clothing/dresses"
              className="px-6 py-3 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition"
            >
              Shop Women\'s Collection
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
