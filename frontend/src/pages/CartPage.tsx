import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Plus, Minus } from 'lucide-react';

interface CartItem {
  cake_id: number;
  quantity: number;
  size: string;
  frosting: string;
  custom_message: string | null;
}

interface CartItemWithDetails extends CartItem {
  cake_name?: string;
  cake_price?: number;
  cake_image?: string;
}

interface CartPageProps {
  token: string;
}

export default function CartPage({ token }: CartPageProps) {
  const [cartItems, setCartItems] = useState<CartItemWithDetails[]>([]);
  const [cakes, setCakes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchCart();
    fetchCakes();
  }, []);

  const fetchCart = async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/cart`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        setCartItems(data);
      }
    } catch (error) {
      console.error('Error fetching cart:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCakes = async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/cakes`);
      if (response.ok) {
        const data = await response.json();
        setCakes(data);
      }
    } catch (error) {
      console.error('Error fetching cakes:', error);
    }
  };

  const getCakeDetails = (cakeId: number) => {
    return cakes.find(c => c.id === cakeId);
  };

  const updateQuantity = async (cakeId: number, newQuantity: number) => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/cart/${cakeId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ quantity: newQuantity })
      });
      if (response.ok) {
        fetchCart();
      }
    } catch (error) {
      console.error('Error updating quantity:', error);
    }
  };

  const removeItem = async (cakeId: number) => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/cart/${cakeId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (response.ok) {
        fetchCart();
      }
    } catch (error) {
      console.error('Error removing item:', error);
    }
  };

  const calculateSubtotal = () => {
    return cartItems.reduce((total, item) => {
      const cake = getCakeDetails(item.cake_id);
      return total + (cake ? cake.price * item.quantity : 0);
    }, 0);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-gray-800 mb-4">Your cart is empty</h2>
          <p className="text-gray-600 mb-6">Add some delicious cakes to get started!</p>
          <Link
            to="/catalog"
            className="inline-block px-6 py-3 bg-gradient-to-r from-pink-400 to-purple-400 text-white font-semibold rounded-lg hover:from-pink-500 hover:to-purple-500 transition-all"
          >
            Browse Cakes
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8">
      <div className="container mx-auto max-w-6xl">
        <h1 className="text-4xl font-bold mb-8 bg-gradient-to-r from-pink-400 via-purple-400 to-blue-400 bg-clip-text text-transparent">
          Shopping Cart
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            {cartItems.map((item) => {
              const cake = getCakeDetails(item.cake_id);
              if (!cake) return null;

              return (
                <div key={item.cake_id} className="bg-white rounded-xl shadow-md p-4 sm:p-6">
                  <div className="flex flex-col sm:flex-row gap-4">
                    <Link to={`/cake/${cake.id}`} className="flex-shrink-0">
                      <img
                        src={cake.image_url}
                        alt={cake.name}
                        className="w-full sm:w-32 h-32 object-cover rounded-lg"
                      />
                    </Link>
                    <div className="flex-grow">
                      <Link to={`/cake/${cake.id}`}>
                        <h3 className="text-xl font-semibold text-gray-800 hover:text-purple-600 transition-colors">
                          {cake.name}
                        </h3>
                      </Link>
                      <p className="text-gray-600 mt-1">Size: {item.size}</p>
                      <p className="text-gray-600">Frosting: {item.frosting}</p>
                      {item.custom_message && (
                        <p className="text-gray-600">Message: "{item.custom_message}"</p>
                      )}
                      <p className="text-lg font-bold text-purple-600 mt-2">
                        ${cake.price.toFixed(2)}
                      </p>
                    </div>
                    <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-4">
                      <div className="flex items-center space-x-2 bg-gray-100 rounded-lg p-1">
                        <button
                          onClick={() => updateQuantity(item.cake_id, item.quantity - 1)}
                          className="p-2 hover:bg-gray-200 rounded transition-colors"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className="px-3 font-semibold">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.cake_id, item.quantity + 1)}
                          className="p-2 hover:bg-gray-200 rounded transition-colors"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                      <button
                        onClick={() => removeItem(item.cake_id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded transition-colors"
                        aria-label="Remove item"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-md p-6 sticky top-24">
              <h2 className="text-2xl font-bold text-gray-800 mb-6">Order Summary</h2>
              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span>${calculateSubtotal().toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Shipping</span>
                  <span>Calculated at checkout</span>
                </div>
                <div className="border-t pt-3 flex justify-between text-xl font-bold text-gray-800">
                  <span>Total</span>
                  <span>${calculateSubtotal().toFixed(2)}</span>
                </div>
              </div>
              <button
                onClick={() => navigate('/checkout')}
                className="w-full py-3 bg-gradient-to-r from-pink-400 to-purple-400 text-white font-semibold rounded-lg hover:from-pink-500 hover:to-purple-500 transition-all"
              >
                Proceed to Checkout
              </button>
              <Link
                to="/catalog"
                className="block text-center mt-4 text-purple-600 hover:text-purple-700 font-medium"
              >
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
