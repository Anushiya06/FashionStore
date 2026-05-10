import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getProduct, addToCart, addToWishlist, removeFromWishlist, getWishlist, getReviews, addReview } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import '../styles/ProductDetails.css';

const ProductDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();

    const [product, setProduct] = useState(null);
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedSize, setSelectedSize] = useState('');
    const [isWishlisted, setIsWishlisted] = useState(false);
    const [addingToCart, setAddingToCart] = useState(false);

    // Review form state
    const [submittingReview, setSubmittingReview] = useState(false);
    const [reviewForm, setReviewForm] = useState({
        rating: 5,
        qualityRating: 5,
        valueRating: 5,
        title: '',
        comment: ''
    });

    useEffect(() => {
        const fetchProductData = async () => {
            try {
                setLoading(true);
                const [productData, reviewsData] = await Promise.all([
                    getProduct(id),
                    getReviews(id)
                ]);
                setProduct(productData);
                setReviews(reviewsData);

                // Check if item is in wishlist if user is logged in
                if (user) {
                    const wishlist = await getWishlist();
                    const inWishlist = wishlist.items?.some(item => (item.product._id || item.product) === id);
                    setIsWishlisted(inWishlist);
                }
            } catch (err) {
                setError(err.response?.data?.error || 'Failed to fetch product details');
            } finally {
                setLoading(false);
            }
        };

        fetchProductData();
    }, [id, user]);

    const handleAddToCart = async () => {
        if (!user) {
            alert('Please login to add items to cart');
            navigate('/login');
            return;
        }

        if (!selectedSize) {
            alert('Please select a size');
            return;
        }

        try {
            setAddingToCart(true);
            await addToCart({ productId: product._id, size: selectedSize, quantity: 1 });
            alert('Added to cart successfully!');
        } catch (err) {
            alert(err.response?.data?.error || 'Failed to add to cart');
        } finally {
            setAddingToCart(false);
        }
    };

    const toggleWishlist = async () => {
        if (!user) {
            alert('Please login to use wishlist');
            navigate('/login');
            return;
        }

        try {
            if (isWishlisted) {
                await removeFromWishlist(product._id);
                setIsWishlisted(false);
                alert('Removed from wishlist');
            } else {
                await addToWishlist(product._id);
                setIsWishlisted(true);
                alert('Added to wishlist');
            }
        } catch (err) {
            alert(err.response?.data?.error || 'Failed to update wishlist');
        }
    };

    const handleReviewSubmit = async (e) => {
        e.preventDefault();
        if (!user) {
            alert('Please login to add a review');
            navigate('/login');
            return;
        }

        try {
            setSubmittingReview(true);
            const newReview = await addReview(id, reviewForm);
            setReviews([newReview, ...reviews]);
            setReviewForm({
                rating: 5,
                qualityRating: 5,
                valueRating: 5,
                title: '',
                comment: ''
            });
            alert('Review submitted successfully!');

            // Refresh product to get updated average rating
            const updatedProduct = await getProduct(id);
            setProduct(updatedProduct);
        } catch (err) {
            alert(err.response?.data?.error || 'Failed to submit review');
        } finally {
            setSubmittingReview(false);
        }
    };

    const renderStars = (rating, name, isEditable = false) => {
        return (
            <div className="stars-input">
                {[1, 2, 3, 4, 5].map((star) => (
                    <span
                        key={star}
                        className={`star ${star <= rating ? 'filled' : ''} ${isEditable ? 'editable' : ''}`}
                        onClick={() => isEditable && setReviewForm({ ...reviewForm, [name]: star })}
                    >
                        ★
                    </span>
                ))}
            </div>
        );
    };

    if (loading) return <div className="product-details-loading">Loading product details...</div>;
    if (error) return <div className="product-details-error">{error}</div>;
    if (!product) return <div className="product-details-error">Product not found</div>;

    const availableSizes = product.sizes?.filter(s => s.stock > 0) || [];

    return (
        <div className="product-details-container">
            <div className="product-details-wrapper">
                {/* Image Section */}
                <div className="product-image-section">
                    <img
                        src={product.images?.[0] || product.image || "/placeholder.jpg"}
                        alt={product.name}
                        className="main-product-image"
                    />
                </div>

                {/* Info Section */}
                <div className="product-info-section">
                    <div className="product-info-header">
                        <span className="product-category">{product.category}</span>
                        <h1 className="product-title">{product.name}</h1>
                        <div className="product-rating-box">
                            <span className="stars">
                                {"★".repeat(Math.floor(product.rating?.average || 0))}
                                {"☆".repeat(5 - Math.floor(product.rating?.average || 0))}
                            </span>
                            <span className="rating-count">({product.rating?.count || 0} reviews)</span>
                        </div>
                    </div>

                    <div className="product-price-box">
                        <span className="current-price">₹{product.price}</span>
                        {product.originalPrice > product.price && (
                            <>
                                <span className="original-price">₹{product.originalPrice}</span>
                                <span className="discount-percent">
                                    {Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}% OFF
                                </span>
                            </>
                        )}
                    </div>

                    <p className="product-description">
                        {product.description || "No description available for this product."}
                    </p>

                    <div className="size-selection-box">
                        <h3>Select Size</h3>
                        <div className="size-options">
                            {availableSizes.length > 0 ? (
                                availableSizes.map((s) => (
                                    <button
                                        key={s.size}
                                        className={`size-btn ${selectedSize === s.size ? 'active' : ''}`}
                                        onClick={() => setSelectedSize(s.size)}
                                    >
                                        {s.size}
                                    </button>
                                ))
                            ) : (
                                <p className="out-of-stock-text">Out of stock</p>
                            )}
                        </div>
                    </div>

                    <div className="product-actions-box">
                        <button
                            className="add-to-cart-large-btn"
                            onClick={handleAddToCart}
                            disabled={addingToCart || availableSizes.length === 0}
                        >
                            {addingToCart ? 'Adding...' : 'Add to Cart'}
                        </button>
                        <button
                            className={`wishlist-toggle-btn ${isWishlisted ? 'active' : ''}`}
                            onClick={toggleWishlist}
                        >
                            <i className={`${isWishlisted ? 'fas' : 'far'} fa-heart`}></i>
                            {isWishlisted ? ' Wishlisted' : ' Add to Wishlist'}
                        </button>
                    </div>

                    <div className="product-highlights">
                        <h3>Product Highlights</h3>
                        <ul>
                            <li>100% Original Products</li>
                            <li>Pay on delivery might be available</li>
                            <li>Easy 30 days returns and exchanges</li>
                            <li>Try & Buy might be available</li>
                        </ul>
                    </div>
                </div>
            </div>

            {/* Reviews Section */}
            <div className="product-reviews-section">
                <div className="reviews-header">
                    <h2>Ratings & Reviews</h2>
                    <div className="overall-rating-summary">
                        <div className="large-rating">{product.rating?.average || 0}</div>
                        <div className="rating-stars-info">
                            <span className="stars">
                                {"★".repeat(Math.floor(product.rating?.average || 0))}
                                {"☆".repeat(5 - Math.floor(product.rating?.average || 0))}
                            </span>
                            <span className="total-reviews">{product.rating?.count || 0} Verified Buyers</span>
                        </div>
                    </div>
                </div>

                <div className="reviews-content-grid">
                    {/* Review Form */}
                    <div className="add-review-container">
                        <h3>Rate this Product</h3>
                        {user ? (
                            <form className="review-form" onSubmit={handleReviewSubmit}>
                                <div className="rating-inputs">
                                    <div className="rating-field">
                                        <label>Overall Quality</label>
                                        {renderStars(reviewForm.qualityRating, 'qualityRating', true)}
                                    </div>
                                    <div className="rating-field">
                                        <label>Value for Money</label>
                                        {renderStars(reviewForm.valueRating, 'valueRating', true)}
                                    </div>
                                    <div className="rating-field">
                                        <label>Overall Experience</label>
                                        {renderStars(reviewForm.rating, 'rating', true)}
                                    </div>
                                </div>
                                <div className="input-group">
                                    <input
                                        type="text"
                                        placeholder="Review Title (Optional)"
                                        value={reviewForm.title}
                                        onChange={(e) => setReviewForm({ ...reviewForm, title: e.target.value })}
                                    />
                                </div>
                                <div className="input-group">
                                    <textarea
                                        placeholder="Write your comments here..."
                                        required
                                        value={reviewForm.comment}
                                        onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                                    ></textarea>
                                </div>
                                <button type="submit" className="submit-review-btn" disabled={submittingReview}>
                                    {submittingReview ? 'Submitting...' : 'Submit Review'}
                                </button>
                            </form>
                        ) : (
                            <div className="login-to-review">
                                <p>Please login to rate this product</p>
                                <button onClick={() => navigate('/login')} className="login-small-btn">Login</button>
                            </div>
                        )}
                    </div>

                    {/* Reviews List */}
                    <div className="reviews-list-container">
                        <h3>User Reviews</h3>
                        {reviews.length > 0 ? (
                            <div className="reviews-list">
                                {reviews.map((review) => (
                                    <div key={review._id} className="review-item">
                                        <div className="review-user-info">
                                            <span className="user-name">{review.user?.name}</span>
                                            <span className="verified-badge">Verified Buyer</span>
                                            <span className="review-date">{new Date(review.createdAt).toLocaleDateString()}</span>
                                        </div>
                                        <div className="review-ratings">
                                            <span className="main-rating-pill">{review.rating} ★</span>
                                            {review.title && <h4 className="review-title">{review.title}</h4>}
                                        </div>
                                        <p className="review-comment">{review.comment}</p>
                                        <div className="review-tags">
                                            <span className="tag">Quality: {review.qualityRating}/5</span>
                                            <span className="tag">Value: {review.valueRating}/5</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="no-reviews">No reviews yet. Be the first to rate!</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProductDetails;
