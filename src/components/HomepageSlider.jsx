import { useEffect, useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../firebase/config';
import './HomepageSlider.css';

function HomepageSlider() {
    const navigate = useNavigate();
    const [sliders, setSliders] = useState([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [loading, setLoading] = useState(true);
    const [isAutoPlaying, setIsAutoPlaying] = useState(true);
    const intervalRef = useRef(null);

    useEffect(() => {
        const fetchSliders = async () => {
            try {
                setLoading(true);
                const snapshot = await getDocs(collection(db, 'sliders'));
                let list = snapshot.docs.map((doc) => {
                    const data = doc.data();
                    return {
                        id: doc.id,
                        backgroundImageUrl: data.imageUrl || data.backgroundImageUrl,
                        heading: data.heading,
                        subheading: data.subheading,
                        ctaText: data.ctaText,
                        ctaLink:
                            data.ctaLink && data.ctaLink.trim() !== '' && data.ctaLink !== '---'
                                ? data.ctaLink
                                : null,
                        status: data.status,
                        displayOrder: data.order !== undefined ? data.order : data.displayOrder,
                        createdAt: data.createdAt,
                        ...data
                    };
                });

                list = list.filter(
                    (slider) =>
                        slider.status === true ||
                        slider.status === 'active' ||
                        (slider.status === undefined && slider.id)
                );

                list.sort((a, b) => {
                    const orderA =
                        a.displayOrder !== undefined
                            ? a.displayOrder
                            : a.order !== undefined
                              ? a.order
                              : Infinity;
                    const orderB =
                        b.displayOrder !== undefined
                            ? b.displayOrder
                            : b.order !== undefined
                              ? b.order
                              : Infinity;
                    if (orderA !== Infinity && orderB !== Infinity) return orderA - orderB;
                    if (orderA !== Infinity) return -1;
                    if (orderB !== Infinity) return 1;
                    const dateA = a.createdAt?.toDate?.() || new Date(a.createdAt || 0);
                    const dateB = b.createdAt?.toDate?.() || new Date(b.createdAt || 0);
                    return dateB - dateA;
                });

                setSliders(list);
            } catch (error) {
                console.error('Error fetching sliders:', error);
                setSliders([]);
            } finally {
                setLoading(false);
            }
        };

        fetchSliders();
    }, []);

    useEffect(() => {
        if (sliders.length <= 1 || !isAutoPlaying) {
            if (intervalRef.current) clearInterval(intervalRef.current);
            return undefined;
        }

        intervalRef.current = setInterval(() => {
            setCurrentIndex((prev) => (prev + 1) % sliders.length);
        }, 5500);

        return () => {
            if (intervalRef.current) clearInterval(intervalRef.current);
        };
    }, [sliders.length, isAutoPlaying]);

    const goTo = (index) => {
        setCurrentIndex(index);
        setIsAutoPlaying(false);
        setTimeout(() => setIsAutoPlaying(true), 10000);
    };

    const goPrev = () => goTo(currentIndex === 0 ? sliders.length - 1 : currentIndex - 1);
    const goNext = () => goTo((currentIndex + 1) % sliders.length);

    const handleSlideNavigate = (slider) => {
        if (!slider) {
            navigate('/products');
            return;
        }
        if (slider.productIds?.length) {
            navigate(`/products?ids=${slider.productIds.join(',')}`);
            return;
        }
        if (slider.productId) {
            navigate(`/products/${slider.productId}`);
            return;
        }
        if (slider.categoryId) {
            navigate(`/products?category=${slider.categoryId}`);
            return;
        }
        if (slider.brandId) {
            navigate(`/products?brand=${slider.brandId}`);
            return;
        }
        if (slider.filterQuery) {
            navigate(`/products?search=${encodeURIComponent(slider.filterQuery)}`);
            return;
        }
        if (slider.ctaLink) {
            if (slider.ctaLink.startsWith('http')) window.open(slider.ctaLink, '_blank');
            else navigate(slider.ctaLink);
            return;
        }
        navigate('/products');
    };

    const slide = sliders[currentIndex];
    const imageUrl = slide?.backgroundImageUrl;
    const heading = slide?.heading || 'New season essentials';
    const subheading = slide?.subheading || 'Elevated everyday pieces for every moment';

    if (loading) {
        return (
            <section className="home-hero home-hero--loading" aria-label="Loading hero">
                <div className="home-hero-loading">Loading…</div>
            </section>
        );
    }

    return (
        <section className="home-hero" aria-label="Featured collection">
            <div
                className="home-hero-media"
                style={
                    imageUrl
                        ? { backgroundImage: `url(${imageUrl})` }
                        : undefined
                }
            >
                {!imageUrl && <div className="home-hero-fallback" />}
                <div className="home-hero-scrim" />
            </div>

            <div className="home-hero-copy">
                <p className="home-hero-kicker">{subheading}</p>
                <h1 className="home-hero-title">{heading}</h1>
                <div className="home-hero-actions">
                    <button
                        type="button"
                        className="home-hero-btn home-hero-btn--primary"
                        onClick={() => handleSlideNavigate(slide)}
                    >
                        {slide?.ctaText || 'Shop now'}
                    </button>
                    <Link to="/products?filter=new" className="home-hero-btn home-hero-btn--ghost">
                        New arrivals
                    </Link>
                    <Link to="/products" className="home-hero-btn home-hero-btn--ghost">
                        Shop all
                    </Link>
                </div>
            </div>

            {sliders.length > 1 && (
                <div className="home-hero-controls">
                    <button type="button" className="home-hero-arrow" onClick={goPrev} aria-label="Previous">
                        ‹
                    </button>
                    <div className="home-hero-dots">
                        {sliders.map((_, i) => (
                            <button
                                key={i}
                                type="button"
                                className={`home-hero-dot ${i === currentIndex ? 'is-active' : ''}`}
                                onClick={() => goTo(i)}
                                aria-label={`Slide ${i + 1}`}
                            />
                        ))}
                    </div>
                    <button type="button" className="home-hero-arrow" onClick={goNext} aria-label="Next">
                        ›
                    </button>
                </div>
            )}
        </section>
    );
}

export default HomepageSlider;
