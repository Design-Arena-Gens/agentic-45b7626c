import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Star, ShoppingCart, ChevronLeft, ChevronRight } from 'lucide-react';

interface Cake {
  id: number;
  name: string;
  description: string;
  price: number;
  image_url: string;
  images: string[];
  flavor: string;
  occasion: string;
  dietary_restrictions: string[];
  sizes: string[];
  frosting_options: string[];
  rating: number;
  reviews_count: number;
}

interface Review {
  id: number;
  user_name: string;
  rating: number;
  comment: string;
  created_at: string;
}

interface CakeDetailPageProps {
  user: { id: number; email: string; name: string; role: string } | null;
  token: string | null;
}

export default function CakeDetailPage({ user, token }: CakeDetailPageProps) {
  const { id } = useParams<{ id: string }>();
  const [cake, setCake] = useState<Cake | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedFrosting, setSelectedFrosting] = useState('');
  const [customMessage, setCustomMessage] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [newReview, setNewReview] = useState({ rating: 5, comment: '' });
  const [addingToCart, setAddingToCart] = useState(false);
  const [cartMessage, setCartMessage] = useState('');

  useEffect(() => {
    fetchCake();
    fetchReviews();
  }, [id]);

  const fetchCake = async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/cakes/${id}`);
      if (response.ok) {
        const data = await response.json();
        setCake(data);
        setSelectedSize(data.sizes[0] || '');
        setSelectedFrosting(data.frosting_options[0] || '');
      }
    } catch (error) {
      console.error('Error fetching cake:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchReviews = async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/cakes/${id}/reviews`);
      if (response.ok) {
        const data = await response.json();
        setReviews(data);
      }
    } catch (error) {
      console.error('Error fetching reviews:', error);
    }
  };

  const handleAddToCart = async () => {
    if (!token) {
      setCartMessage('Please login to add items to cart');
      return;
    }

    setAddingToCart(true);
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/cart`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          cake_id: parseInt(id!),
          quantity,
          size: selectedSize,
          frosting: selectedFrosting,
          custom_message: customMessage || null
        })
      });

      if (response.ok) {
        setCartMessage('Added to cart successfully!');
        setTimeout(() => setCartMessage(''), 3000);
      } else {
        setCartMessage('Failed to add to cart');
      }
    } catch (error) {
      console.error('Error adding to cart:', error);
      setCartMessage('Error adding to cart');
    } finally {
      setAddingToCart(false);
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/cakes/${id}/reviews`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(newReview)
      });

      if (response.ok) {
        setNewReview({ rating: 5, comment: '' });
        fetchReviews();
        fetchCake();
      }
    } catch (error) {
      console.error('Error submitting review:', error);
    }
  };

  const nextImage = () => {
    if (cake) {
      setCurrentImageIndex((prev) => (prev + 1) % cake.images.length);
    }
  };

  const prevImage = () => {
    if (cake) {
      setCurrentImageIndex((prev) => (prev - 1 + cake.images.length) % cake.images.length);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  if (!cake) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Cake not found</h2>
          <Link to="/catalog" className="text-purple-600 hover:text-purple-700">
            Back to catalog
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8">
      <div className="container mx-auto max-w-7xl">
        <Link to="/catalog" className="inline-flex items-center text-purple-600 hover:text-purple-700 mb-6">
          <ChevronLeft className="w-5 h-5" />
          <span>Back to catalog</span>
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          <div>
            <div className="relative aspect-square rounded-xl overflow-hidden bg-gray-100 mb-4">
              <img
                src={cake.images[currentImageIndex]}
                alt={`${cake.name} - Image ${currentImageIndex + 1}`}
                className="w-full h-full object-cover"
              />
              {cake.images.length > 1 && (
                <>
                  <button
                    onClick={prevImage}
                    className="absolute left-2 top-1/2 transform -translate-y-1/2 p-2 bg-white bg-opacity-75 rounded-full hover:bg-opacity-100 transition-all"
                    aria-label="Previous image"
                  >
                    <ChevronLeft className="w-6 h-6" />
                  </button>
                  <button
                    onClick={nextImage}
                    className="absolute right-2 top-1/2 transform -translate-y-1/2 p-2 bg-white bg-opacity-75 rounded-full hover:bg-opacity-100 transition-all"
                    aria-label="Next image"
                  >
                    <ChevronRight className="w-6 h-6" />
                  </button>
                </>
              )}
            </div>
            {cake.images.length > 1 && (
              <div className="flex space-x-2 overflow-x-auto">
                {cake.images.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentImageIndex(index)}
                    className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 ${
                      index === currentImageIndex ? 'border-purple-600' : 'border-gray-200'
                    }`}
                  >
                    <img src={image} alt={`Thumbnail ${index + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-xl shadow-md p-6">
            <h1 className="text-3xl font-bold text-gray-800 mb-4">{cake.name}</h1>
            <div className="flex items-center space-x-2 mb-4">
              <div className="flex">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`w-5 h-5 ${
                      i < Math.floor(cake.rating) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
                    }`}
                  />
                ))}
              </div>
              <span className="text-gray-600">
                {cake.rating.toFixed(1)} ({cake.reviews_count} reviews)
              </span>
            </div>
            <p className="text-gray-700 mb-6">{cake.description}</p>
            <div className="text-3xl font-bold text-purple-600 mb-6">${cake.price.toFixed(2)}</div>

            <div className="space-y-4 mb-6">
              <div>
                <label htmlFor="size" className="block text-sm font-medium text-gray-700 mb-2">
                  Size
                </label>
                <select
                  id="size"
                  value={selectedSize}
                  onChange={(e) => setSelectedSize(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-400 focus:border-transparent"
                  aria-label="Select cake size"
                >
                  {cake.sizes.map((size) => (
                    <option key={size} value={size}>
                      {size}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="frosting" className="block text-sm font-medium text-gray-700 mb-2">
                  Frosting
                </label>
                <select
                  id="frosting"
                  value={selectedFrosting}
                  onChange={(e) => setSelectedFrosting(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-400 focus:border-transparent"
                  aria-label="Select frosting type"
                >
                  {cake.frosting_options.map((frosting) => (
                    <option key={frosting} value={frosting}>
                      {frosting}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-2">
                  Custom Message (Optional)
                </label>
                <input
                  id="message"
                  type="text"
                  value={customMessage}
                  onChange={(e) => setCustomMessage(e.target.value)}
                  placeholder="e.g., Happy Birthday Sarah!"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-400 focus:border-transparent"
                  aria-label="Custom message for cake"
                />
              </div>

              <div>
                <label htmlFor="quantity" className="block text-sm font-medium text-gray-700 mb-2">
                  Quantity
                </label>
                <input
                  id="quantity"
                  type="number"
                  min="1"
                  value={quantity}
                  onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-400 focus:border-transparent"
                  aria-label="Quantity"
                />
              </div>
            </div>

            <button
              onClick={handleAddToCart}
              disabled={addingToCart}
              className="w-full py-3 bg-gradient-to-r from-pink-400 to-purple-400 text-white font-semibold rounded-lg hover:from-pink-500 hover:to-purple-500 transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
              aria-label="Add to cart"
            >
              <ShoppingCart className="w-5 h-5" />
              <span>{addingToCart ? 'Adding...' : 'Add to Cart'}</span>
            </button>
            {cartMessage && (
              <p className={`mt-2 text-center ${cartMessage.includes('success') ? 'text-green-600' : 'text-red-600'}`}>
                {cartMessage}
              </p>
            )}

            {cake.dietary_restrictions.length > 0 && (
              <div className="mt-4">
                <p className="text-sm font-medium text-gray-700 mb-2">Dietary Options:</p>
                <div className="flex flex-wrap gap-2">
                  {cake.dietary_restrictions.map((restriction) => (
                    <span
                      key={restriction}
                      className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm"
                    >
                      {restriction}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6 mb-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">Customer Reviews</h2>
          
          {user && token && (
            <form onSubmit={handleSubmitReview} className="mb-8 p-4 bg-gray-50 rounded-lg">
              <h3 className="text-lg font-semibold mb-4">Write a Review</h3>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Rating</label>
                <div className="flex space-x-2">
                  {[1, 2, 3, 4, 5].map((rating) => (
                    <button
                      key={rating}
                      type="button"
                      onClick={() => setNewReview({ ...newReview, rating })}
                      className="focus:outline-none"
                      aria-label={`Rate ${rating} stars`}
                    >
                      <Star
                        className={`w-8 h-8 ${
                          rating <= newReview.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>
              <div className="mb-4">
                <label htmlFor="review-comment" className="block text-sm font-medium text-gray-700 mb-2">
                  Comment
                </label>
                <textarea
                  id="review-comment"
                  value={newReview.comment}
                  onChange={(e) => setNewReview({ ...newReview, comment: e.target.value })}
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-400 focus:border-transparent"
                  required
                  aria-label="Review comment"
                />
              </div>
              <button
                type="submit"
                className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
              >
                Submit Review
              </button>
            </form>
          )}

          <div className="space-y-4">
            {reviews.length === 0 ? (
              <p className="text-gray-600">No reviews yet. Be the first to review this cake!</p>
            ) : (
              reviews.map((review) => (
                <div key={review.id} className="border-b border-gray-200 pb-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <span className="font-semibold text-gray-800">{review.user_name}</span>
                      <div className="flex">
                        {[...Array(review.rating)].map((_, i) => (
                          <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                        ))}
                      </div>
                    </div>
                    <span className="text-sm text-gray-500">
                      {new Date(review.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-gray-700">{review.comment}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
