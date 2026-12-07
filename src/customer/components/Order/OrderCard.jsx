import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getProductImageUrl, PRODUCT_IMAGE_FALLBACK } from '../../../utils/productImage';
import OrderTracker from './OrderTracker';

const formatCurrency = (value) => {
  const amount = Number(value);
  return Number.isFinite(amount) ? `₹${amount.toLocaleString('en-IN')}` : '—';
};

const formatDate = (dateString) => {
  if (!dateString) return '—';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

const getStatusBadge = (status) => {
  const statusConfig = {
    PENDING: { bg: 'bg-amber-100', text: 'text-amber-800', label: 'Pending' },
    PLACED: { bg: 'bg-blue-100', text: 'text-blue-800', label: 'Placed' },
    CONFIRMED: { bg: 'bg-violet-100', text: 'text-violet-800', label: 'Confirmed' },
    SHIPPED: { bg: 'bg-cyan-100', text: 'text-cyan-800', label: 'Shipped' },
    OUT_FOR_DELIVERY: { bg: 'bg-indigo-100', text: 'text-indigo-800', label: 'Out for Delivery' },
    DELIVERED: { bg: 'bg-green-100', text: 'text-green-800', label: 'Delivered' },
    CANCELLED: { bg: 'bg-red-100', text: 'text-red-800', label: 'Cancelled' },
    RETURNED: { bg: 'bg-gray-100', text: 'text-gray-800', label: 'Returned' },
  };
  const config = statusConfig[status] || { bg: 'bg-gray-100', text: 'text-gray-800', label: status };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.bg} ${config.text}`}>
      {config.label}
    </span>
  );
};

const OrderCard = ({ order, onCancel }) => {
  const navigate = useNavigate();
  const [expanded, setExpanded] = useState(false);
  const items = Array.isArray(order?.orderItems) ? order.orderItems : [];
  const status = order?.orderStatus || 'PENDING';

  const handleToggleExpand = (e) => {
    e.stopPropagation();
    setExpanded(!expanded);
  };

  const handleCardClick = () => {
    if (order?.id !== undefined && order?.id !== null) {
      navigate(`/account/order/${encodeURIComponent(order.id)}`);
    }
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      handleCardClick();
    }
  };

  const canCancel = ['PENDING', 'PLACED', 'CONFIRMED'].includes(status);

  return (
    <div
      className={`w-full border rounded-xl shadow-sm transition-all duration-200 ${
        expanded ? 'ring-2 ring-indigo-500/50 shadow-lg' : 'hover:shadow-md hover:border-indigo-200'
      }`}
      role="button"
      tabIndex={0}
      onClick={handleCardClick}
      onKeyDown={handleKeyDown}
      aria-expanded={expanded}
      aria-label={`View order ${order?.orderId || order?.id || ''} ${expanded ? 'collapse tracking' : 'expand tracking'}`}
    >
      <div className="p-5 sm:p-6" onClick={(e) => e.stopPropagation()}>
        <div className="flex flex-col sm:flex-row sm:items-start gap-4">
          <button
            type="button"
            className="flex-shrink-0 w-20 h-20 sm:w-24 sm:h-24 rounded-lg overflow-hidden bg-gray-50 flex items-center justify-center"
            onClick={(e) => e.stopPropagation()}
            aria-label="Product image"
          >
            {items.length > 0 ? (
              <>
                {items.map((item, idx) => (
                  <img
                    key={`${item.id}-${idx}`}
                    className="w-full h-full object-cover"
                    src={getProductImageUrl(item.product?.imageUrl)}
                    alt={item.product?.title || 'Product image'}
                    onError={(event) => {
                      event.currentTarget.onerror = null;
                      event.currentTarget.src = PRODUCT_IMAGE_FALLBACK;
                    }}
                  />
                ))}
              </>
            ) : (
              <span className="text-gray-400 text-xs">No image</span>
            )}
          </button>

          <div className="flex-1 min-w-0 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
            <div className="flex-1 min-w-0 space-y-2">
              {items.length > 0 ? (
                items.map((item, idx) => (
                  <div key={`${item.id}-${idx}`} className="space-y-1">
                    <p className="font-semibold text-gray-900 truncate">
                      {item.product?.title || 'Product name unavailable'}
                    </p>
                    <p className="text-sm text-gray-500">
                      {item.product?.brand && <span className="font-medium">{item.product.brand}</span>}
                      {item.product?.brand && <span className="mx-1">·</span>}
                      <span>Size: {item.size || 'Not specified'}</span>
                      <span className="mx-1">·</span>
                      <span>Qty: {item.quantity ?? '—'}</span>
                    </p>
                    <p className="text-sm font-medium text-gray-700">
                      {formatCurrency(item.discountedPrice ?? item.product?.discountedPrice)}
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-gray-500">No items in this order</p>
              )}
            </div>

            <div className="flex flex-col items-end sm:items-end gap-2 w-full sm:w-auto">
              <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                <span className="text-sm text-gray-500">Order ID:</span>
                <span className="font-mono text-sm font-medium text-gray-900 truncate max-w-xs">
                  #{order?.orderId || order?.id || '—'}
                </span>
              </div>
              <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                <span className="text-sm text-gray-500">Date:</span>
                <span className="text-sm text-gray-700">{formatDate(order?.orderDate)}</span>
              </div>
              <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                {getStatusBadge(status)}
              </div>
            </div>
          </div>

          <button
            type="button"
            className="flex-shrink-0 p-2 text-gray-400 hover:text-indigo-600 transition-colors"
            onClick={handleToggleExpand}
            aria-label={expanded ? 'Collapse tracking timeline' : 'Expand tracking timeline'}
            aria-expanded={expanded}
          >
            <svg
              className={`w-5 h-5 transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
        </div>
      </div>

      {expanded && (
        <div className="bg-gray-50/50 border-t border-gray-100 px-5 sm:px-6 pb-6 animate-in fade-in slide-in-from-top-2 duration-200">
          <OrderTracker order={order} statusHistory={order?.statusHistory} />
          {canCancel && onCancel && (
            <div className="mt-6 pt-4 border-t border-gray-200 flex justify-end">
              <button
                type="button"
                onClick={() => onCancel(order.id)}
                className="px-4 py-2 text-sm font-medium text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg border border-red-200 transition-colors"
              >
                Cancel Order
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default OrderCard;