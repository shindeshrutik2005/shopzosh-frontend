import React, { useCallback, useEffect, useState } from 'react';
import { Rating } from '@mui/material';
import { useSelector } from 'react-redux';
import { api } from '../../../config/apiConfig';

const getErrorMessage = (error, fallbackMessage) => {
  const responseData = error.response && error.response.data;
  if (typeof responseData === 'string' && responseData.trim()) return responseData;
  if (typeof responseData?.message === 'string') return responseData.message;
  if (typeof responseData?.error === 'string') return responseData.error;
  return error.message || fallbackMessage;
};

const initialsFromName = (name) => {
  if (!name || name === 'Customer') return 'C';
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return parts[0][0].toUpperCase();
};

const AVATAR_COLORS = [
  '#5746d8', '#6366f1', '#4f46e5', '#7c3aed', '#8b5cf6',
  '#2563eb', '#3b82f6', '#0ea5e9', '#0d9488', '#10b981',
];

const avatarColorFor = (userId) => {
  if (!userId) return AVATAR_COLORS[0];
  const hash = String(userId).split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return AVATAR_COLORS[hash % AVATAR_COLORS.length];
};

const STAR_LABELS = {
  5: 'Excellent',
  4: 'Very Good',
  3: 'Good',
  2: 'Fair',
  1: 'Poor',
};

const STAR_COLORS = {
  5: '#16A34A',
  4: '#F59E0B',
  3: '#EAB308',
  2: '#F97316',
  1: '#DC2626',
};

const renderStars = (rating) => {
  const filled = Math.max(0, Math.min(5, Math.round(rating || 0)));
  const color = STAR_COLORS[filled] || '#94a3b8';
  return (
    <span className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <span
          key={n}
          className="text-sm"
          style={{ color: n <= filled ? color : '#cbd5e1' }}
        >
          ★
        </span>
      ))}
    </span>
  );
};

export default function ProductReviews({ productId }) {
  const auth = useSelector((state) => state.auth || {});
  const hasJwt = Boolean(
    auth.jwt
    || (typeof window !== 'undefined' && window.localStorage.getItem('jwt')),
  );
  const [stats, setStats] = useState(null);
  const [ratings, setRatings] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [reviewText, setReviewText] = useState('');
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewError, setReviewError] = useState('');
  const [reviewMessage, setReviewMessage] = useState('');
  const [ratingValue, setRatingValue] = useState(0);
  const [ratingLoading, setRatingLoading] = useState(false);
  const [ratingError, setRatingError] = useState('');
  const [ratingMessage, setRatingMessage] = useState('');

  const loadStats = useCallback(async () => {
    if (!hasJwt) return;
    try {
      const { data } = await api.get(
        `/api/ratings/summary/${encodeURIComponent(productId)}`,
      );
      setStats(data);
    } catch (error) {
      setLoadError(getErrorMessage(error, 'Unable to load rating summary.'));
    }
  }, [productId, hasJwt]);

  const loadRatings = useCallback(async () => {
    if (!hasJwt) {
      setRatings([]);
      return;
    }
    try {
      const { data } = await api.get(
        `/api/ratings/product/${encodeURIComponent(productId)}`,
      );
      if (!Array.isArray(data)) throw new Error('Unexpected rating response.');
      setRatings(data);
    } catch (error) {
      setLoadError(getErrorMessage(error, 'Unable to load product ratings.'));
    }
  }, [productId, hasJwt]);

  const loadReviews = useCallback(async () => {
    if (!hasJwt) {
      setReviews([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setLoadError('');
    try {
      const { data } = await api.get(
        `/api/reviews/product/${encodeURIComponent(productId)}`,
      );
      if (!Array.isArray(data)) {
        throw new Error('The review service returned an unexpected response.');
      }
      setReviews(data);
    } catch (error) {
      setLoadError(getErrorMessage(error, 'Unable to load product reviews.'));
    } finally {
      setLoading(false);
    }
  }, [productId, hasJwt]);

  useEffect(() => {
    loadStats();
    loadRatings();
    loadReviews();
  }, [loadStats, loadRatings, loadReviews]);

  const averageRating = stats?.averageRating ?? 0;
  const totalRatings = stats?.totalRatings ?? 0;
  const starDistribution = stats?.starDistribution ?? [];

  const feedbackItems = React.useMemo(() => {
    const ratingByUser = new Map();
    ratings.forEach((r) => {
      ratingByUser.set(r.userId, r.rating);
    });
    const items = [];
    reviews.forEach((r) => {
      items.push({
        id: `review-${r.id}`,
        type: 'review',
        userId: r.userId,
        userName: r.userName || 'Customer',
        rating: ratingByUser.get(r.userId) ?? null,
        reviewText: r.reviewText || r.review || '',
        createdAt: r.createdAt,
      });
    });
    ratings.forEach((r) => {
      const hasReview = reviews.some((rv) => rv.userId === r.userId);
      if (hasReview) return;
      items.push({
        id: `rating-${r.id}`,
        type: 'rating',
        userId: r.userId,
        userName: r.userName || 'Customer',
        rating: r.rating,
        reviewText: '',
        createdAt: r.createdAt,
      });
    });
    items.sort((a, b) => {
      const aTime = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const bTime = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return bTime - aTime;
    });
    return items;
  }, [reviews, ratings]);

  const submitReview = async (event) => {
    event.preventDefault();
    const text = reviewText.trim();
    if (!text) {
      setReviewError('Enter a review before submitting.');
      return;
    }
    setReviewLoading(true);
    setReviewError('');
    setReviewMessage('');
    try {
      await api.post('/api/reviews', {
        productId: Number(productId),
        review: text,
      });
      setReviewText('');
      setReviewMessage('Your review was submitted.');
      await loadReviews();
      await loadStats();
    } catch (error) {
      setReviewError(getErrorMessage(error, 'Unable to submit your review.'));
    } finally {
      setReviewLoading(false);
    }
  };

  const submitRating = async (event) => {
    event.preventDefault();
    if (!ratingValue) {
      setRatingError('Choose a rating from 1 to 5 stars.');
      return;
    }
    setRatingLoading(true);
    setRatingError('');
    setRatingMessage('');
    try {
      await api.post('/api/ratings', {
        productId: Number(productId),
        rating: ratingValue,
      });
      setRatingValue(0);
      setRatingMessage('Your rating was submitted.');
      await loadRatings();
      await loadStats();
    } catch (error) {
      setRatingError(getErrorMessage(error, 'Unable to submit your rating.'));
    } finally {
      setRatingLoading(false);
    }
  };

  const formatDate = (iso) => {
    if (!iso) return '';
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return '';
    return date.toLocaleDateString('en-IN', {
      year: 'numeric', month: 'short', day: 'numeric',
    });
  };

  return (
    <section id="product-reviews" className="mt-12 scroll-mt-32 rounded-xl border bg-white p-5 sm:p-8">
      <h2 className="text-2xl font-bold text-gray-900 mb-8">Ratings and reviews</h2>

      {!hasJwt && (
        <p className="mt-4 text-sm text-gray-600">
          Sign in to view customer reviews or submit a rating and review.
        </p>
      )}

      {loading && <p className="mt-4 text-sm text-gray-600" role="status">Loading reviews...</p>}
      {loadError && <p className="mt-4 text-sm text-red-600" role="alert">{loadError}</p>}

      {hasJwt && !loading && !loadError && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-10">
          {/* LEFT: Average Rating Summary */}
          <div className="space-y-6">
            <div className="rounded-xl border p-6 sm:p-8">
              <div className="flex items-baseline gap-2 mb-6">
                <span className="text-4xl font-bold text-gray-900">{averageRating.toFixed(1)}</span>
                <span className="text-lg font-medium text-gray-600">/ 5</span>
              </div>
              <div className="flex items-center gap-2 mb-6">
                <Rating
                  name="average-rating"
                  value={averageRating}
                  readOnly
                  precision={1}
                  sx={{ color: '#f59e0b', fontSize: 24 }}
                />
                <span className="text-sm font-medium text-gray-600">
                  {totalRatings} customer rating{totalRatings !== 1 ? 's' : ''}
                </span>
              </div>
              <div className="space-y-3">
                {starDistribution.slice().reverse().map((bucket) => (
                  <div key={bucket.stars} className="flex items-center gap-3">
                    <span className="text-sm font-medium text-gray-700 w-24 whitespace-nowrap">
                      {STAR_LABELS[bucket.stars]}
                    </span>
                    <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className="h-full"
                        style={{
                          width: `${bucket.percentage ?? 0}%`,
                          backgroundColor: STAR_COLORS[bucket.stars],
                        }}
                      />
                    </div>
                    <span className="text-sm w-12 text-right">{bucket.percentage ?? 0}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT: Customer Feedback */}
          <div className="space-y-6">
            <div className="flex items-baseline gap-2">
              <h3 className="text-lg font-bold text-gray-900">Customer Feedback</h3>
              <span className="text-sm font-medium text-gray-500">({feedbackItems.length})</span>
            </div>
            <div className="space-y-4 max-h-[340px] overflow-y-auto pr-2">
              {feedbackItems.length === 0 ? (
                <p className="text-sm text-gray-500 text-center py-8">
                  No reviews yet. Be the first to share your experience.
                </p>
              ) : (
                feedbackItems.map((item) => (
                  <article
                    key={item.id}
                    className="rounded-xl border p-4 bg-gray-50"
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0">
                        <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold" style={{ backgroundColor: avatarColorFor(item.userId), color: '#fff' }}>
                          {initialsFromName(item.userName)}
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-baseline gap-2 mb-1">
                          <span className="font-semibold text-gray-900">{item.userName}</span>
                          {item.rating && renderStars(item.rating)}
                        </div>
                        {item.createdAt && (
                          <p className="text-xs text-gray-500 mb-2">{formatDate(item.createdAt)}</p>
                        )}
                        {item.reviewText && (
                          <p className="text-sm text-gray-700 leading-relaxed">{item.reviewText}</p>
                        )}
                        {!item.reviewText && item.rating && (
                          <p className="text-xs text-gray-500 italic">Rated this product</p>
                        )}
                      </div>
                    </div>
                  </article>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {!hasJwt && !loading && !loadError && reviews.length === 0 && ratings.length === 0 && (
        <p className="mt-4 text-sm text-gray-600">No customer reviews yet.</p>
      )}

      {/* BELOW: Submit Rating & Review */}
      {hasJwt ? (
        <div className="mt-8 border-t pt-8">
          <h3 className="text-lg font-bold text-gray-900 mb-6">Share Your Experience</h3>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <form onSubmit={submitRating} className="space-y-4">
              <h4 className="font-semibold text-gray-900">Rate this product</h4>
              <div className="flex items-center gap-3">
                <Rating
                  name={`submit-rating-${productId}`}
                  value={ratingValue}
                  precision={1}
                  onChange={(event, value) => setRatingValue(value || 0)}
                  sx={{ color: '#f59e0b', fontSize: 32 }}
                />
              </div>
              {ratingError && <p className="text-sm text-red-600" role="alert">{ratingError}</p>}
              {ratingMessage && <p className="text-sm text-green-700" role="status">{ratingMessage}</p>}
              <button
                type="submit"
                disabled={ratingLoading || !ratingValue}
                className="w-full rounded-md bg-[#5746d8] px-4 py-3 text-sm font-semibold text-white disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {ratingLoading ? 'Submitting rating...' : 'Submit rating'}
              </button>
            </form>

            <form onSubmit={submitReview} className="space-y-4">
              <label htmlFor="product-review" className="block font-semibold text-gray-900">
                Write a review
              </label>
              <textarea
                id="product-review"
                value={reviewText}
                onChange={(event) => setReviewText(event.target.value)}
                rows={4}
                maxLength={2000}
                placeholder="Share your thoughts about this product..."
                className="w-full rounded-md border p-3 text-gray-900"
              />
              {reviewError && <p className="text-sm text-red-600" role="alert">{reviewError}</p>}
              {reviewMessage && <p className="text-sm text-green-700" role="status">{reviewMessage}</p>}
              <button
                type="submit"
                disabled={reviewLoading || !reviewText.trim()}
                className="w-full rounded-md bg-[#5746d8] px-4 py-3 text-sm font-semibold text-white disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {reviewLoading ? 'Submitting review...' : 'Submit review'}
              </button>
            </form>
          </div>
        </div>
      ) : (
        <p className="mt-8 border-t pt-5 text-sm text-gray-600">
          Sign in using the account button in the header to submit a rating or review.
        </p>
      )}
    </section>
  );
}
