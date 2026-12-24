import { useEffect, useState } from 'react';
import { restaurantService } from '../services/restaurantService';
import { unwrapList } from '../services/api';
import FoodCard from '../components/FoodCard';
import { SkeletonGrid } from '../components/Loader';

export default function FoodMenuPage() {
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [category, setCategory] = useState('');
  const [search, setSearch] = useState('');
  const [vegOnly, setVegOnly] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    restaurantService.listFoodCategories().then(({ data }) => setCategories(unwrapList(data))).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = {};
    if (category) params.category = category;
    if (search.trim()) params.search = search.trim();
    if (vegOnly) params.is_veg = 'true';
    restaurantService
      .listFoodItems(params)
      .then(({ data }) => setItems(unwrapList(data)))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, [category, search, vegOnly]);

  return (
    <div className="container page-wrapper">
      <div className="section-header">
        <div>
          <h1 className="section-title">Food Menu</h1>
          <p className="section-subtitle">Browse dishes across all partner restaurants.</p>
        </div>
      </div>

      <div className="filter-bar">
        <input className="form-input" placeholder="Search dishes or restaurants..." value={search} onChange={(e) => setSearch(e.target.value)} />
        <select className="form-select" value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">All Food Categories</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 500, cursor: 'pointer' }}>
          <input type="checkbox" checked={vegOnly} onChange={(e) => setVegOnly(e.target.checked)} />
          Veg Only
        </label>
      </div>

      {loading ? <SkeletonGrid count={8} /> : items.length === 0 ? (
        <div className="empty-state"><h3>No dishes found</h3></div>
      ) : (
        <div className="grid-4">
          {items.map((item) => <FoodCard key={item.id} item={item} />)}
        </div>
      )}
    </div>
  );
}
