import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, ShieldCheck, Truck, UtensilsCrossed, Wallet } from 'lucide-react';
import { productService } from '../services/productService';
import { restaurantService } from '../services/restaurantService';
import { unwrapList } from '../services/api';
import ProductCard from '../components/ProductCard';
import RestaurantCard from '../components/RestaurantCard';
import FoodCard from '../components/FoodCard';
import { SkeletonGrid } from '../components/Loader';

export default function HomePage() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [restaurants, setRestaurants] = useState([]);
  const [foods, setFoods] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      productService.listCategories(),
      productService.listProducts({ featured: 'true' }),
      restaurantService.listRestaurants({ featured: 'true' }),
      restaurantService.listFoodItems({ featured: 'true' }),
    ])
      .then(([catRes, prodRes, restRes, foodRes]) => {
        setCategories(unwrapList(catRes.data));
        setProducts(unwrapList(prodRes.data).slice(0, 4));
        setRestaurants(unwrapList(restRes.data).slice(0, 3));
        setFoods(unwrapList(foodRes.data).slice(0, 4));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    navigate(`/products?search=${encodeURIComponent(query.trim())}`);
  };

  return (
    <div>
      <section className="hero">
        <div className="container hero-inner">
          <div>
            <h1>Everything You Need, Delivered to Your Door.</h1>
            <p>
              Shop quality products and order fresh meals from top local restaurants in one clean, unified platform with easy Cash on Delivery.
            </p>
            <form onSubmit={handleSearch} className="hero-search">
              <input
                type="text"
                placeholder="Search products or dishes..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <button type="submit" className="btn btn-accent">
                <Search size={18} /> Search
              </button>
            </form>
            <div style={{ display: 'flex', gap: 12, marginTop: 22, flexWrap: 'wrap' }}>
              <Link to="/products" className="btn btn-outline">Browse Products</Link>
              <Link to="/restaurants" className="btn btn-accent">Order Food</Link>
            </div>
          </div>

          <div
            style={{
              
              background: 'rgba(255,255,255,0.08)',
              border: '1px solid rgba(255,255,255,0.16)',
              borderRadius: 16,
              padding: 28,
            }}
          >
            <h3 style={{ color: '#fff', marginBottom: 12 }}>Today&apos;s Special Offers</h3>
            <p style={{ color: '#e2e8f0', fontSize: '0.95rem', marginBottom: 14 }}>
              Free delivery on product orders above ₹999 and restaurant orders above ₹500.
            </p>
            <span className="badge badge-orange">Cash on Delivery • Pay Later</span>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title">Product Categories</h2>
              <p className="section-subtitle">Explore curated essentials across everyday departments.</p>
            </div>
          </div>
          <div className="grid-4">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                to={`/products?category=${cat.id}`}
                className="card card-hover"
                style={{ padding: 20 }}
              >
                <h3 style={{ fontSize: '1.05rem', marginBottom: 6 }}>{cat.name}</h3>
                <p className="muted" style={{ fontSize: '0.85rem' }}>{cat.description || 'Browse category items'}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section" style={{ background: '#fff' }}>
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title">Featured Products</h2>
              <p className="section-subtitle">Popular picks loaded directly from our catalog.</p>
            </div>
            <Link to="/products" className="btn btn-outline btn-sm">View All Products</Link>
          </div>
          {loading ? <SkeletonGrid /> : (
            <div className="grid-4">
              {products.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          )}
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title">Popular Restaurants</h2>
              <p className="section-subtitle">Order freshly prepared food from verified kitchens.</p>
            </div>
            <Link to="/restaurants" className="btn btn-outline btn-sm">All Restaurants</Link>
          </div>
          {loading ? <SkeletonGrid count={3} /> : (
            <div className="grid-3">
              {restaurants.map((r) => <RestaurantCard key={r.id} restaurant={r} />)}
            </div>
          )}
        </div>
      </section>

      <section className="section" style={{ background: '#fff' }}>
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title">Featured Dishes</h2>
              <p className="section-subtitle">Customer-favorite meals ready to add to your cart.</p>
            </div>
            <Link to="/menu" className="btn btn-outline btn-sm">Full Menu</Link>
          </div>
          {loading ? <SkeletonGrid /> : (
            <div className="grid-4">
              {foods.map((item) => <FoodCard key={item.id} item={item} />)}
            </div>
          )}
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="grid-4">
            {[
              { icon: Truck, title: 'Fast Delivery', desc: 'Track product and food orders separately in real time.' },
              { icon: Wallet, title: 'Pay Later / COD', desc: 'No online payment needed—pay safely on delivery.' },
              { icon: ShieldCheck, title: 'Verified Stock', desc: 'Prices and stock are validated securely by the server.' },
              { icon: UtensilsCrossed, title: 'Fresh Kitchens', desc: 'Curated local restaurants with live menu availability.' },
            ].map((b) => (
              <div key={b.title} className="card" style={{ padding: 22 }}>
                <b.icon size={26} color="#f97316" style={{ marginBottom: 10 }} />
                <h3 style={{ fontSize: '1.02rem', marginBottom: 6 }}>{b.title}</h3>
                <p className="muted" style={{ fontSize: '0.86rem' }}>{b.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
