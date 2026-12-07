import { useSelector } from 'react-redux';

export default function Profile() {
  const user = useSelector((state) => state.auth.user);
  const isLoading = useSelector((state) => state.auth.isLoading);
  const error = useSelector((state) => state.auth.error);
  const fullName = user?.fullName || [user?.firstName, user?.lastName]
    .filter((name) => typeof name === 'string' && name.trim())
    .join(' ') || '—';

  return (
    <main className="min-h-[60vh] bg-gray-50 px-4 py-10 sm:px-6 lg:px-8">
      <section className="mx-auto max-w-3xl rounded-xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
        <h1 className="text-2xl font-bold text-gray-900">My Profile</h1>
        <p className="mt-1 text-sm text-gray-500">Your ShopZosh account information</p>
        {isLoading && <p role="status" className="mt-6 text-sm text-gray-600">Loading your profile...</p>}
        {error && <p role="alert" className="mt-6 text-sm text-red-600">{error}</p>}
        {user ? (
          <dl className="mt-6 grid gap-5 sm:grid-cols-2">
            <div>
              <dt className="text-sm font-medium text-gray-500">Full name</dt>
              <dd className="mt-1 text-base text-gray-900">{fullName}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Email</dt>
              <dd className="mt-1 break-all text-base text-gray-900">{user.email}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Account type</dt>
              <dd className="mt-1 text-base text-gray-900">{user.role || 'CUSTOMER'}</dd>
            </div>
          </dl>
        ) : (
          <p className="mt-6 text-sm text-gray-600">Sign in to view your profile.</p>
        )}
      </section>
    </main>
  );
}
