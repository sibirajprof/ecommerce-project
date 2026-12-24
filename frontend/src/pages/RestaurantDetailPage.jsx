import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, MapPin, Phone, Star } from 'lucide-react';
import { restaurantService } from '../services/restaurantService';
import { unwrapList } from '../services/api';
import FoodCard from '../components/FoodCard';
import Loader from '../components/Loader';

export default function RestaurantDetailPage() {
  const { id } = useParams();
  const [restaurant, setRestaurant] = useState(null);
  const [menu, setMenu] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCat, setSelectedCat] = useState('');
  const [vegOnly, setVegOnly] = useState(false);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      restaurantService.getRestaurant(id),
      restaurantService.listFoodCategories(),
    ])
      .then(([rRes, cRes]) => {
        setRestaurant(rRes.data);
        setCategories(unwrapList(cRes.data));
      })
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    const params = {};
    if (selectedCat) params.category = selectedCat;
    if (vegOnly) params.is_veg = 'true';
    if (search.trim()) params.search = search.trim();
    restaurantService
      .getMenu(id, params)
      .then(({ data }) => setMenu(unwrapList(data)))
      .catch(() => setMenu([]));
  }, [id, selectedCat, vegOnly, search]);

  if (loading) return <Loader text="Loading restaurant..." />;
  if (!restaurant) return <div className="container page-wrapper"><div className="empty-state"><h3>Restaurant not found</h3></div></div>;

  return (
    <div className="container page-wrapper">
      <Link to="/restaurants" className="btn btn-outline btn-sm" style={{ marginBottom: 20 }}>
        <ArrowLeft size={15} /> Back to Restaurants
      </Link>

      <div className="card" style={{ padding: 26, marginBottom: 28 }}>
        <div className="row-between" style={{ flexWrap: 'wrap' }}>
          <div>
            <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
              <span className="badge badge-orange">{restaurant.cuisine_type}</span>
              <span className={`badge ${restaurant.is_available ? 'badge-success' : 'badge-error'}`}>
                {restaurant.is_available ? 'Accepting Orders' : 'Closed'}
              </span>
            </div>
            <h1 style={{ fontSize: '2rem', marginBottom: 8 }}>{restaurant.name}</h1>
            <p className="muted" style={{ marginBottom: 12 }}>{restaurant.description}</p>
            <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><MapPin size={15} /> {restaurant.address}</span>
              {restaurant.phone && <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><Phone size={15} /> {restaurant.phone}</span>}
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontWeight: 600, color: 'var(--color-text)' }}>
                <Star size={15} fill="#f97316" color="#f97316" /> {Number(restaurant.rating).toFixed(1)}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="filter-bar">
        <input className="form-input" placeholder="Search menu items..." value={search} onChange={(e) => setSearch(e.target.value)} />
        <select className="form-select" value={selectedCat} onChange={(e) => setSelectedCat(e.target.value)}>
          <option value="">All Categories</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 500, cursor: 'pointer' }}>
          <input type="checkbox" checked={vegOnly} onChange={(e) => setVegOnly(e.target.checked)} />
          Veg Only
        </label>
      </div>

      {menu.length === 0 ? (
        <div className="empty-state"><h3>No matching menu items</h3></div>
      ) : (
        <div className="grid-4">
          {menu.map((item) => <FoodCard key={item.id} item={item} />)}
        </div>
      )}
    </div>
  );
}
