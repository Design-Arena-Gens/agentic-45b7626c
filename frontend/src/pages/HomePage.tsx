import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { Star, ChevronLeft, ChevronRight } from 'lucide-react';

interface Testimonial {
  id: number;
  user_name: string;
  rating: number;
  comment: string;
  created_at: string;
}

export default function HomePage() {
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [currentTestimonial, setCurrentTestimonial] = useState(0);

  useEffect(() => {
    fetchTestimonials();
  }, []);

  const fetchTestimonials = async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/testimonials`);
      if (response.ok) {
        const data = await response.json();
        setTestimonials(data);
      }
    } catch (error) {
      console.error('Error fetching testimonials:', error);
    }
  };

  const nextTestimonial = () => {
    setCurrentTestimonial((prev) => (prev + 1) % testimonials.length);
  };

  const prevTestimonial = () => {
    setCurrentTestimonial((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  };

  return (
    <div className="min-h-screen">
      <section className="relative h-screen flex items-center justify-center overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: 'url(https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=1920)',
            filter: 'brightness(0.7)'
          }}
          role="img"
          aria-label="Beautiful chocolate cake"
        />
        <div className="relative z-10 text-center px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-white mb-6 animate-fade-in">
            Indulge in Sweet Perfection
          </h1>
          <p className="text-xl sm:text-2xl text-white mb-8 animate-fade-in-delay">
            Handcrafted cakes made with love for every special occasion
          </p>
          <Link
            to="/catalog"
            className="inline-block px-8 py-4 bg-gradient-to-r from-pink-400 to-purple-400 text-white text-lg font-semibold rounded-full hover:from-pink-500 hover:to-purple-500 transition-all transform hover:scale-105 shadow-lg"
            aria-label="Browse our cake collection"
          >
            Browse Cakes
          </Link>
        </div>
      </section>

      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="container mx-auto max-w-6xl">
          <h2 className="text-4xl font-bold text-center mb-4 bg-gradient-to-r from-pink-400 via-purple-400 to-blue-400 bg-clip-text text-transparent">
            Why Choose Sweet Dreams Bakery?
          </h2>
          <p className="text-center text-gray-600 mb-12 max-w-2xl mx-auto">
            We create memorable moments with our artisanal cakes, crafted with premium ingredients and attention to detail
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center p-6 rounded-xl bg-gradient-to-br from-pink-50 to-pink-100 hover:shadow-lg transition-shadow">
              <div className="w-16 h-16 bg-pink-400 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl" role="img" aria-label="Fresh ingredients">🥚</span>
              </div>
              <h3 className="text-xl font-semibold mb-2 text-gray-800">Fresh Ingredients</h3>
              <p className="text-gray-600">Only the finest, freshest ingredients in every cake</p>
            </div>
            <div className="text-center p-6 rounded-xl bg-gradient-to-br from-purple-50 to-purple-100 hover:shadow-lg transition-shadow">
              <div className="w-16 h-16 bg-purple-400 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl" role="img" aria-label="Custom designs">🎨</span>
              </div>
              <h3 className="text-xl font-semibold mb-2 text-gray-800">Custom Designs</h3>
              <p className="text-gray-600">Personalized cakes tailored to your vision</p>
            </div>
            <div className="text-center p-6 rounded-xl bg-gradient-to-br from-blue-50 to-blue-100 hover:shadow-lg transition-shadow">
              <div className="w-16 h-16 bg-blue-400 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl" role="img" aria-label="Fast delivery">🚚</span>
              </div>
              <h3 className="text-xl font-semibold mb-2 text-gray-800">Fast Delivery</h3>
              <p className="text-gray-600">Fresh delivery within 3 days guaranteed</p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50">
        <div className="container mx-auto max-w-4xl">
          <h2 className="text-4xl font-bold text-center mb-12 bg-gradient-to-r from-pink-400 via-purple-400 to-blue-400 bg-clip-text text-transparent">
            What Our Customers Say
          </h2>
          {testimonials.length > 0 && (
            <div className="relative bg-white rounded-2xl shadow-xl p-8 sm:p-12">
              <div className="text-center">
                <div className="flex justify-center mb-4" role="img" aria-label={`${testimonials[currentTestimonial].rating} star rating`}>
                  {[...Array(testimonials[currentTestimonial].rating)].map((_, i) => (
                    <Star key={i} className="w-6 h-6 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <p className="text-xl text-gray-700 mb-6 italic">
                  "{testimonials[currentTestimonial].comment}"
                </p>
                <p className="text-lg font-semibold text-purple-600">
                  - {testimonials[currentTestimonial].user_name}
                </p>
              </div>
              <button
                onClick={prevTestimonial}
                className="absolute left-2 top-1/2 transform -translate-y-1/2 p-2 bg-purple-400 text-white rounded-full hover:bg-purple-500 transition-colors"
                aria-label="Previous testimonial"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button
                onClick={nextTestimonial}
                className="absolute right-2 top-1/2 transform -translate-y-1/2 p-2 bg-purple-400 text-white rounded-full hover:bg-purple-500 transition-colors"
                aria-label="Next testimonial"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
              <div className="flex justify-center mt-6 space-x-2">
                {testimonials.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentTestimonial(index)}
                    className={`w-3 h-3 rounded-full transition-colors ${
                      index === currentTestimonial ? 'bg-purple-600' : 'bg-gray-300'
                    }`}
                    aria-label={`Go to testimonial ${index + 1}`}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="container mx-auto max-w-6xl text-center">
          <h2 className="text-4xl font-bold mb-6 bg-gradient-to-r from-pink-400 via-purple-400 to-blue-400 bg-clip-text text-transparent">
            Ready to Order Your Dream Cake?
          </h2>
          <p className="text-xl text-gray-600 mb-8">
            Browse our collection and find the perfect cake for your celebration
          </p>
          <Link
            to="/catalog"
            className="inline-block px-8 py-4 bg-gradient-to-r from-pink-400 to-purple-400 text-white text-lg font-semibold rounded-full hover:from-pink-500 hover:to-purple-500 transition-all transform hover:scale-105 shadow-lg"
          >
            View All Cakes
          </Link>
        </div>
      </section>
    </div>
  );
}
