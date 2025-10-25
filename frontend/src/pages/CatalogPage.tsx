import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Star, Filter } from 'lucide-react';

interface Cake {
  id: number;
  name: string;
  description: string;
  price: number;
  image_url: string;
  flavor: string;
  occasion: string;
  dietary_restrictions: string[];
  rating: number;
  reviews_count: number;
}

export default function CatalogPage() {
  const [cakes, setCakes] = useState<Cake[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    flavor: '',
    occasion: '',
    dietary: '',
    min_price: '',
    max_price: '',
    sort_by: 'name'
  });
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    fetchCakes();
  }, [filters]);

  const fetchCakes = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.flavor) params.append('flavor', filters.flavor);
      if (filters.occasion) params.append('occasion', filters.occasion);
      if (filters.dietary) params.append('dietary', filters.dietary);
      if (filters.min_price) params.append('min_price', filters.min_price);
      if (filters.max_price) params.append('max_price', filters.max_price);
      if (filters.sort_by) params.append('sort_by', filters.sort_by);

      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/cakes?${params}`);
      if (response.ok) {
        const data = await response.json();
        setCakes(data);
      }
    } catch (error) {
      console.error('Error fetching cakes:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setFilters({
      flavor: '',
      occasion: '',
      dietary: '',
      min_price: '',
      max_price: '',
      sort_by: 'name'
    });
  };

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8">
      <div className="container mx-auto max-w-7xl">
        <h1 className="text-4xl sm:text-5xl font-bold text-center mb-8 bg-gradient-to-r from-pink-400 via-purple-400 to-blue-400 bg-clip-text text-transparent">
          Our Cake Collection
        </h1>

        <div className="mb-8">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center space-x-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors mb-4 md:hidden"
            aria-label="Toggle filters"
          >
            <Filter className="w-5 h-5" />
            <span>Filters</span>
          </button>

          <div className={`bg-white rounded-xl shadow-md p-6 ${showFilters ? 'block' : 'hidden md:block'}`}>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
              <div>
                <label htmlFor="flavor" className="block text-sm font-medium text-gray-700 mb-2">
                  Flavor
                </label>
                <select
                  id="flavor"
                  value={filters.flavor}
                  onChange={(e) => handleFilterChange('flavor', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-400 focus:border-transparent"
                  aria-label="Filter by flavor"
                >
                  <option value="">All Flavors</option>
                  <option value="chocolate">Chocolate</option>
                  <option value="vanilla">Vanilla</option>
                  <option value="red velvet">Red Velvet</option>
                  <option value="lemon">Lemon</option>
                  <option value="strawberry">Strawberry</option>
                  <option value="carrot">Carrot</option>
                </select>
              </div>

              <div>
                <label htmlFor="occasion" className="block text-sm font-medium text-gray-700 mb-2">
                  Occasion
                </label>
                <select
                  id="occasion"
                  value={filters.occasion}
                  onChange={(e) => handleFilterChange('occasion', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-400 focus:border-transparent"
                  aria-label="Filter by occasion"
                >
                  <option value="">All Occasions</option>
                  <option value="birthday">Birthday</option>
                  <option value="wedding">Wedding</option>
                  <option value="anniversary">Anniversary</option>
                  <option value="celebration">Celebration</option>
                </select>
              </div>

              <div>
                <label htmlFor="dietary" className="block text-sm font-medium text-gray-700 mb-2">
                  Dietary
                </label>
                <select
                  id="dietary"
                  value={filters.dietary}
                  onChange={(e) => handleFilterChange('dietary', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-400 focus:border-transparent"
                  aria-label="Filter by dietary restrictions"
                >
                  <option value="">All Options</option>
                  <option value="gluten-free">Gluten-Free</option>
                  <option value="vegan">Vegan</option>
                </select>
              </div>

              <div>
                <label htmlFor="sort" className="block text-sm font-medium text-gray-700 mb-2">
                  Sort By
                </label>
                <select
                  id="sort"
                  value={filters.sort_by}
                  onChange={(e) => handleFilterChange('sort_by', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-400 focus:border-transparent"
                  aria-label="Sort cakes"
                >
                  <option value="name">Name</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                  <option value="rating">Rating</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
              <div>
                <label htmlFor="min_price" className="block text-sm font-medium text-gray-700 mb-2">
                  Min Price
                </label>
                <input
                  id="min_price"
                  type="number"
                  value={filters.min_price}
                  onChange={(e) => handleFilterChange('min_price', e.target.value)}
                  placeholder="$0"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-400 focus:border-transparent"
                  aria-label="Minimum price"
                />
              </div>
              <div>
                <label htmlFor="max_price" className="block text-sm font-medium text-gray-700 mb-2">
                  Max Price
                </label>
                <input
                  id="max_price"
                  type="number"
                  value={filters.max_price}
                  onChange={(e) => handleFilterChange('max_price', e.target.value)}
                  placeholder="$100"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-400 focus:border-transparent"
                  aria-label="Maximum price"
                />
              </div>
            </div>

            <button
              onClick={clearFilters}
              className="px-4 py-2 text-purple-600 hover:text-purple-700 font-medium transition-colors"
              aria-label="Clear all filters"
            >
              Clear Filters
            </button>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
            <p className="mt-4 text-gray-600">Loading cakes...</p>
          </div>
        ) : cakes.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-xl text-gray-600">No cakes found matching your criteria.</p>
            <button
              onClick={clearFilters}
              className="mt-4 px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {cakes.map((cake) => (
              <Link
                key={cake.id}
                to={`/cake/${cake.id}`}
                className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-shadow transform hover:scale-105 duration-300"
              >
                <div className="aspect-square overflow-hidden">
                  <img
                    src={cake.image_url}
                    alt={cake.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-4">
                  <h3 className="text-lg font-semibold text-gray-800 mb-2 line-clamp-1">
                    {cake.name}
                  </h3>
                  <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                    {cake.description}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="text-xl font-bold text-purple-600">
                      ${cake.price.toFixed(2)}
                    </span>
                    <div className="flex items-center space-x-1">
                      <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                      <span className="text-sm text-gray-600">
                        {cake.rating.toFixed(1)} ({cake.reviews_count})
                      </span>
                    </div>
                  </div>
                  {cake.dietary_restrictions.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {cake.dietary_restrictions.map((restriction) => (
                        <span
                          key={restriction}
                          className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded-full"
                        >
                          {restriction}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
