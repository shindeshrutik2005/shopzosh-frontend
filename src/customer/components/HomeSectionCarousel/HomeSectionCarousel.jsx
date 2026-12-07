
import React, { useEffect, useState, useRef } from 'react'
import HomeSectionCard from '../HomeSectionCard/HomeSectionCard';
import AliceCarousel from 'react-alice-carousel';
import 'react-alice-carousel/lib/alice-carousel.css';
import Button from '@mui/material/Button';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';

export const getVisibleItemCount = (viewportWidth) => {
    if (viewportWidth >= 1024) return 5.5;
    if (viewportWidth >= 720) return 3;
    return 1;
};

const HomeSectionCarousel = ({data,sectionName}) => {

    const [activeIndex, setActiveIndex] = useState(0);
    const [visibleItemCount, setVisibleItemCount] = useState(() => (
        typeof window === 'undefined' ? 1 : getVisibleItemCount(window.innerWidth)
    ));
    const carouselRef = useRef(null);

    const responsive = {
        0: { items: 1 },
        720: { items: 3 },
        1024: { items: 5.5 },
    };

    useEffect(() => {
        const updateVisibleItemCount = () => {
            setVisibleItemCount(getVisibleItemCount(window.innerWidth));
        };
        window.addEventListener('resize', updateVisibleItemCount);
        return () => window.removeEventListener('resize', updateVisibleItemCount);
    }, []);

    const slidePrev = () => {
        carouselRef.current.slidePrev();
    };

    const slideNext = () => {
        carouselRef.current.slideNext();
    };

    const syncActiveIndex = ({ item }) => {
        setActiveIndex(item);
    };

    const items = (Array.isArray(data) ? data : []).slice(0, 10).map((item) =>
        <HomeSectionCard key={item.id} product={item} />
    );
    const hasItems = items.length > 0;

    return (
        <div className={hasItems ? 'border' : 'rounded-lg border border-dashed border-gray-200 bg-white'}>
            <h2 className={`font-extrabold text-grey-800 ${hasItems ? 'py-5 text-2xl' : 'px-4 pt-3 pb-1 text-lg'}`}>
                {sectionName}
            </h2>
            <div className={hasItems ? 'relative p-5' : 'px-4 pb-3'}>

                {hasItems ? (
                    <AliceCarousel
                        ref={carouselRef}
                        items={items}
                        disableButtonsControls
                        responsive={responsive}
                        disableDotsControls
                        onSlideChanged={syncActiveIndex}
                    />
                ) : (
                    <p className="rounded-md bg-gray-50 px-3 py-2 text-center text-sm text-gray-500">
                        No products currently available.
                    </p>
                )}

                {activeIndex < items.length - visibleItemCount && (
                    <Button
                        variant="contained"
                        className="z-50 bg-white"
                        onClick={slideNext}
                        sx={{
                            position: 'absolute',
                            top: "8rem",
                            right: "0rem",
                            transform: "translateX(50%) rotate(90deg)",
                            bgcolor: "white",
                        }}
                        aria-label={`Next ${sectionName} products`}
                    >
                        <NavigateNextIcon sx={{
                            color: "black",
                            transform: "rotate(-90deg)"
                        }} />
                    </Button>
                )}

                {activeIndex > 0 && (
                    <Button
                        variant="contained"
                        className="z-50 bg-white"
                        onClick={slidePrev}
                        sx={{
                            position: 'absolute',
                            top: "8rem",
                            left: "0rem",
                            transform: "translateX(-50%) rotate(-90deg)",
                            bgcolor: "white",
                        }}
                        aria-label={`Previous ${sectionName} products`}
                    >
                        <NavigateNextIcon sx={{
                            color: "black",
                            transform: "rotate(-90deg)"
                        }} />
                    </Button>
                )}

            </div>
        </div>
    );
};

export default HomeSectionCarousel;
