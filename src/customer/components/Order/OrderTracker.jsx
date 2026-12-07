import React from 'react';

const TRACKING_STAGES = [
  { key: 'PENDING', label: 'Pending', description: 'Order received' },
  { key: 'PLACED', label: 'Placed', description: 'Payment confirmed' },
  { key: 'CONFIRMED', label: 'Order Confirmed', description: 'Order confirmed by seller' },
  { key: 'SHIPPED', label: 'Shipping', description: 'Order shipped from warehouse' },
  { key: 'OUT_FOR_DELIVERY', label: 'Out for Delivery', description: 'Order out for delivery' },
  { key: 'DELIVERED', label: 'Delivered', description: 'Order delivered successfully' },
  { key: 'CANCELLED', label: 'Cancelled', description: 'Order cancelled' },
];

const OrderTracker = ({ order, statusHistory }) => {
  const currentStatus = order?.orderStatus || 'PENDING';
  const isCancelled = currentStatus === 'CANCELLED';

  const getStageIndex = (status) => {
    const idx = TRACKING_STAGES.findIndex((s) => s.key === status);
    return idx >= 0 ? idx : -1;
  };

  const currentStageIndex = getStageIndex(currentStatus);

  const getStageStatus = (stageIndex) => {
    if (isCancelled) {
      if (stageIndex === TRACKING_STAGES.length - 1) return 'current';
      if (stageIndex < currentStageIndex && currentStageIndex < TRACKING_STAGES.length - 1) return 'completed';
      return 'upcoming';
    }
    if (stageIndex < currentStageIndex) return 'completed';
    if (stageIndex === currentStageIndex) return 'current';
    return 'upcoming';
  };

  const getHistoryDate = (stageKey) => {
    if (!statusHistory || !Array.isArray(statusHistory)) return null;
    const history = statusHistory.find((h) => h.status === stageKey);
    return history?.updatedAt ? new Date(history.updatedAt) : null;
  };

  const formatDate = (date) => {
    if (!date) return '';
    return date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="order-tracker mt-6 pt-6 border-t border-gray-100">
      <div className="relative">
        <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-gray-200" aria-hidden="true" />
        <div className="space-y-6">
          {TRACKING_STAGES.map((stage, index) => {
            const stageStatus = getStageStatus(index);
            const historyDate = getHistoryDate(stage.key);
            const isCompleted = stageStatus === 'completed';
            const isCurrent = stageStatus === 'current';

            if (isCancelled && index > currentStageIndex && index < TRACKING_STAGES.length - 1) {
              return null;
            }

            const showStage = !isCancelled || index <= currentStageIndex || index === TRACKING_STAGES.length - 1;

            if (!showStage) return null;

            return (
              <div key={stage.key} className="relative flex items-start">
                <div className="flex-shrink-0 w-16">
                  <div
                    className={`relative flex h-8 w-8 items-center justify-center rounded-full border-2 transition-all ${
                      isCompleted
                        ? 'bg-green-500 border-green-500'
                        : isCurrent
                        ? 'bg-indigo-600 border-indigo-600'
                        : 'bg-white border-gray-300'
                    }`}
                    style={{ zIndex: 1 }}
                  >
                    {isCompleted && (
                      <svg className="h-5 w-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                    {!isCompleted && !isCurrent && (
                      <span className="h-2 w-2 rounded-full bg-gray-400" />
                    )}
                    {isCurrent && !isCompleted && (
                      <span className="animate-pulse h-3 w-3 rounded-full bg-indigo-300" />
                    )}
                  </div>
                </div>
                <div className="ml-4 flex-1 min-w-0 pt-1">
                  <div className="flex items-baseline gap-2">
                    <span
                      className={`font-medium text-sm ${
                        isCompleted ? 'text-green-700' : isCurrent ? 'text-indigo-700' : 'text-gray-500'
                      }`}
                    >
                      {stage.label}
                    </span>
                    {isCurrent && !isCancelled && (
                      <span className="px-2 py-0.5 text-xs font-medium bg-indigo-50 text-indigo-700 rounded-full">
                        Current
                      </span>
                    )}
                    {isCancelled && index === TRACKING_STAGES.length - 1 && (
                      <span className="px-2 py-0.5 text-xs font-medium bg-red-50 text-red-700 rounded-full">
                        Cancelled
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-sm text-gray-500">{stage.description}</p>
                  {historyDate && (
                    <p className="mt-1 text-xs text-gray-400">
                      {isCompleted ? 'Completed on ' : isCurrent ? 'Updated on ' : ''}{formatDate(historyDate)}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default OrderTracker;