import React from 'react';
export default function Company() {
  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      <section><p className="font-semibold text-indigo-600">About our company</p><h1 className="mt-2 text-4xl font-bold">A simple destination for everyday style</h1><p className="mt-5 max-w-3xl text-lg text-gray-600">Company and contact details can be added as the business information becomes available.</p></section>
      <section className="mt-12 grid gap-6 md:grid-cols-3">
        {[
          ['Our Story', 'The approved company story has not been supplied.'],
          ['What We Sell', 'Confirm the product categories and offerings before launch.'],
          ['Why Choose Us', 'Add verified business information before publishing this section.'],
        ].map(([title, body]) => <article key={title} className="rounded-lg border p-6"><h2 className="text-xl font-bold">{title}</h2><p className="mt-3 text-gray-600">{body}</p></article>)}
      </section>
      <section className="mt-12"><h2 className="text-2xl font-bold">Contact Information</h2><p className="mt-3 text-gray-600">Official email, phone, and address details have not been supplied.</p></section>
    </main>
  );
}
