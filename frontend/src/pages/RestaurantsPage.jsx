import { useEffect, useState } from 'react';
import { restaurantService } from '../services/restaurantService';
import { unwrapList } from '../services/api';
import RestaurantCard from '../components/RestaurantCard';
import { SkeletonGrid } from '../components/Loader';

export default function RestaurantsPage() {
  const [restaurants, setRestaurants] = useState([]);
  const [search, setSearch] = useState('');
  const [cuisine, setCuisine] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const params = {};
    if (search.trim()) params.search = search.trim();
    if (cuisine.trim()) params.cuisine = cuisine.trim();
    restaurantService
      .listRestaurants(params)
      .then(({ data }) => setRestaurants(unwrapList(data)))
      .catch(() => setRestaurants([]))
      .finally(() => setLoading(false));
  }, [search, cuisine]);

  return (
    <div className="container page-wrapper">
      <div className="section-header">
        <div>
          <h1 className="section-title">Restaurants</h1>
          <p className="section-subtitle">Discover local kitchens and explore their live food menus.</p>
        </div>
      </div>

      <div className="filter-bar">
        <input
          className="form-input"
          placeholder="Search restaurants or dishes..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select className="form-select" value={cuisine} onChange={(e) => setCuisine(e.target.value)}>
          <option value="">All Cuisines</option>
          <option value="South Indian">South Indian</option>
          <option value="North Indian">North Indian</option>
          <option value="Italian">Italian &amp; Cafe</option>
          <option value="Chinese">Chinese</option>
        </select>
      </div>

      {loading ? <SkeletonGrid count={3} /> : restaurants.length === 0 ? (
        <div className="empty-state"><h3>No restaurants found</h3></div>
      ) : (
        <div className="grid-3">
          {restaurants.map((r) => <RestaurantCard key={r.id} restaurant={r} />)}
        </div>
      )}
    </div>
  );
}
