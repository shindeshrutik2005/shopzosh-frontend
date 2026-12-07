import React from 'react';
import { Link } from 'react-router-dom';
export default function NotFound() {
  return <main className="px-6 py-20 text-center"><h1 className="text-5xl font-bold">404</h1><p className="mt-4 text-gray-600">The page you requested could not be found.</p><Link to="/" className="mt-6 inline-block font-semibold text-indigo-600">Return home</Link></main>;
}
