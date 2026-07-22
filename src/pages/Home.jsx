import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { collection, getDocs, limit, query, orderBy } from 'firebase/firestore';
import { db } from '../firebase/config';
import HomepageSlider from '../components/HomepageSlider';
import ProductSkeleton from '../components/ProductSkeleton';
import ProductCard from '../components/ProductCard';
import { useCart } from '../contexts/CartContext';
import { useCartDrawer } from '../contexts/CartDrawerContext';
import { useToast } from '../contexts/ToastContext';
import './Home.css';

function formatCategoryName(name = '') {
    return String(name)
        .replace(/([a-z])([A-Z])/g, '$1 $2')
        .replace(/[_-]+/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .replace(/\b\w/g, (c) => c.toUpperCase());
}

function Home() {
    const [featuredProducts, setFeaturedProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [addingId, setAddingId] = useState(null);
    const { addToCart } = useCart();
    const { openCartDrawer } = useCartDrawer();
    const { success: showSuccess, error: showError } = useToast();

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [inventorySnap, categoriesSnap] = await Promise.all([
                    getDocs(query(collection(db, 'inventory'), orderBy('createdAt', 'desc'), limit(20))),
                    getDocs(collection(db, 'categories'))
                ]);

                let products = inventorySnap.docs.map((doc) => ({
                    id: doc.id,
                    ...doc.data()
                }));

                products = products
                    .filter((product) => {
                        const isOnline = product.onlineStatus === true;
                        const status = (product.status || '').toLowerCase();
                        const isHidden = status === 'hidden' || status === 'hide';
                        const hasHiddenField = product.hidden === true || product.hide === true;
                        return isOnline && !isHidden && !hasHiddenField;
                    })
                    .slice(0, 8);

                const cats = categoriesSnap.docs
                    .map((doc) => ({ id: doc.id, ...doc.data() }))
                    .filter((c) => c.name)
                    .slice(0, 6);

                setFeaturedProducts(products);
                setCategories(cats);
            } catch (error) {
                console.error('Error fetching home data:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    const getDefaultSize = (product) => {
        if (product.sizes && Array.isArray(product.sizes) && product.sizes.length > 0) {
            const first = product.sizes[0];
            return typeof first === 'object' && first.size ? first.size : first;
        }
        return 'M';
    };

    const handleQuickAdd = async (e, product) => {
        e.preventDefault();
        e.stopPropagation();
        if (addingId) return;
        setAddingId(product.id);
        try {
            const result = await addToCart(product, getDefaultSize(product), 1);
            if (result.success) {
                showSuccess(`${product.productName || 'Product'} added to bag`);
                openCartDrawer();
            } else {
                showError(result.error || 'Could not add to bag');
            }
        } catch {
            showError('Could not add to bag');
        } finally {
            setAddingId(null);
        }
    };

    const categoryCardClass = (index) => {
        const styles = ['dept-card--a', 'dept-card--b', 'dept-card--c', 'dept-card--d', 'dept-card--e', 'dept-card--f'];
        return styles[index % styles.length];
    };

    return (
        <div className="home-container">
            <HomepageSlider />

            <section className="dept-section" aria-label="Shop by category">
                <div className="dept-heading">
                    <p className="dept-eyebrow">Men&apos;s collection</p>
                    <h2 className="dept-title">Shop by category</h2>
                </div>
                <div className="dept-grid">
                    {categories.length > 0 ? (
                        categories.map((cat, index) => (
                            <Link
                                key={cat.id}
                                to={`/products?category=${encodeURIComponent(cat.id)}`}
                                className={`dept-card ${cat.imageUrl ? 'dept-card--custom' : categoryCardClass(index)}`}
                                style={
                                    cat.imageUrl
                                        ? {
                                              backgroundImage: `linear-gradient(145deg, rgba(20, 20, 20, 0.2), rgba(20, 20, 20, 0.45)), url(${cat.imageUrl})`,
                                          }
                                        : undefined
                                }
                            >
                                <span className="dept-card-label">{formatCategoryName(cat.name)}</span>
                                <span className="dept-card-cta">Shop now →</span>
                            </Link>
                        ))
                    ) : (
                        <>
                            <Link to="/products?filter=new" className="dept-card dept-card--a">
                                <span className="dept-card-label">New arrivals</span>
                                <span className="dept-card-cta">Shop now →</span>
                            </Link>
                            <Link to="/products" className="dept-card dept-card--b">
                                <span className="dept-card-label">All products</span>
                                <span className="dept-card-cta">Shop now →</span>
                            </Link>
                        </>
                    )}
                </div>
            </section>

            <section className="new-arrivals-section">
                <div className="section-heading">
                    <h2 className="section-title-large">New arrivals</h2>
                    <Link to="/products?filter=new" className="section-link">View all</Link>
                </div>

                {loading ? (
                    <div className="products-grid home-products-grid">
                        <ProductSkeleton count={8} />
                    </div>
                ) : featuredProducts.length === 0 ? (
                    <div className="no-products">No products available at the moment.</div>
                ) : (
                    <div className="products-grid home-products-grid">
                        {featuredProducts.map((product) => (
                            <ProductCard
                                key={product.id}
                                product={product}
                                showQuickAdd
                                quickAddLoading={addingId === product.id}
                                onQuickAdd={handleQuickAdd}
                            />
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
}

export default Home;
