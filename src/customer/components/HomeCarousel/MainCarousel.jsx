import React from 'react';
import { mainCarouselData } from './MainCarouselData';
import AliceCarousel from 'react-alice-carousel';
import 'react-alice-carousel/lib/alice-carousel.css';
import { useNavigate } from 'react-router-dom';
import { PRODUCT_IMAGE_FALLBACK } from '../../../utils/productImage';

const MainCarousel = () => {
    const navigate = useNavigate();

    const items = mainCarouselData.map((item, index) => (
        <button
            key={index}
            type="button"
            className="shopzosh-main-carousel__slide block w-full cursor-pointer bg-transparent p-0"
            onClick={() => navigate(item.path)}
            aria-label={item.alt || "Shop featured product collection"}
        >
            <img
                className="shopzosh-main-carousel__image block w-full"
                src={item.image}
                alt={item.alt || "Featured product collection"}
                onError={(event) => {
                    event.currentTarget.onerror = null;
                    event.currentTarget.src = PRODUCT_IMAGE_FALLBACK;
                }}
            />
        </button>
    ));

    return (
        <div className="shopzosh-main-carousel">
            <AliceCarousel
                items={items}
                disableButtonsControls
                autoPlay
                autoPlayInterval={2000}
                infinite
            />
        </div>
    );
};

export default MainCarousel;