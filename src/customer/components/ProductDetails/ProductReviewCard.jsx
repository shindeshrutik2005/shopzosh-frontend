import React from 'react';
import { Avatar } from '@mui/material';

const ProductReviewCard = ({ review }) => {
    if (!review || typeof review.review !== 'string') return null;
    const date = review.createdAt ? new Date(review.createdAt) : null;
    const formattedDate = date && !Number.isNaN(date.getTime())
        ? date.toLocaleDateString('en-IN')
        : '';

    return (
        <article className="flex gap-4 border-b pb-5 last:border-b-0">
            <Avatar sx={{ bgcolor: '#5746d8' }}>C</Avatar>
            <div className="min-w-0">
                <p className="font-semibold">Customer review</p>
                {formattedDate && <p className="mt-1 text-sm text-gray-500">{formattedDate}</p>}
                <p className="mt-3 whitespace-pre-wrap text-gray-700">{review.review}</p>
            </div>
        </article>
    );
};

export default ProductReviewCard;