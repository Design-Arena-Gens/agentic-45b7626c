import { Link } from 'react-router-dom';
import { ShoppingCart, User, LogOut, LayoutDashboard } from 'lucide-react';

interface NavbarProps {
  user: { id: number; email: string; name: string; role: string } | null;
  onLogout: () => void;
}

export default function Navbar({ user, onLogout }: NavbarProps) {
  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="flex items-center space-x-2">
            <span className="text-2xl font-bold bg-gradient-to-r from-pink-400 via-purple-400 to-blue-400 bg-clip-text text-transparent">
              Sweet Dreams Bakery
            </span>
          </Link>

          <div className="hidden md:flex items-center space-x-8">
            <Link to="/" className="text-gray-700 hover:text-purple-600 transition-colors font-medium">
              Home
            </Link>
            <Link to="/catalog" className="text-gray-700 hover:text-purple-600 transition-colors font-medium">
              Browse Cakes
            </Link>
            {user && (
              <Link to="/cart" className="text-gray-700 hover:text-purple-600 transition-colors font-medium flex items-center space-x-1">
                <ShoppingCart className="w-5 h-5" />
                <span>Cart</span>
              </Link>
            )}
          </div>

          <div className="flex items-center space-x-4">
            {user ? (
              <>
                {user.role === 'admin' && (
                  <Link
                    to="/admin"
                    className="hidden md:flex items-center space-x-1 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                    aria-label="Admin Dashboard"
                  >
                    <LayoutDashboard className="w-4 h-4" />
                    <span>Admin</span>
                  </Link>
                )}
                <Link
                  to="/account"
                  className="flex items-center space-x-1 text-gray-700 hover:text-purple-600 transition-colors"
                  aria-label="My Account"
                >
                  <User className="w-5 h-5" />
                  <span className="hidden md:inline">{user.name}</span>
                </Link>
                <button
                  onClick={onLogout}
                  className="flex items-center space-x-1 text-gray-700 hover:text-red-600 transition-colors"
                  aria-label="Logout"
                >
                  <LogOut className="w-5 h-5" />
                  <span className="hidden md:inline">Logout</span>
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-gray-700 hover:text-purple-600 transition-colors font-medium"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 bg-gradient-to-r from-pink-400 to-purple-400 text-white rounded-lg hover:from-pink-500 hover:to-purple-500 transition-all font-medium"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>

        <div className="md:hidden flex justify-around py-2 border-t">
          <Link to="/" className="text-gray-700 hover:text-purple-600 transition-colors text-sm">
            Home
          </Link>
          <Link to="/catalog" className="text-gray-700 hover:text-purple-600 transition-colors text-sm">
            Browse
          </Link>
          {user && (
            <Link to="/cart" className="text-gray-700 hover:text-purple-600 transition-colors text-sm flex items-center space-x-1">
              <ShoppingCart className="w-4 h-4" />
              <span>Cart</span>
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
