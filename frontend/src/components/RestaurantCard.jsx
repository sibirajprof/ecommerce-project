import { Link } from 'react-router-dom';
import { Star, UtensilsCrossed } from 'lucide-react';

export default function RestaurantCard({ restaurant }) {
  return (
    <article className="card card-hover" style={{ display: 'flex', flexDirection: 'column' }}>
      <div className="media-box">
        {restaurant.image ? (
          <img src={restaurant.image} alt={restaurant.name} />
        ) : (
          <UtensilsCrossed size={40} opacity={0.45} />
        )}
      </div>
      <div className="card-body" style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
        <div className="row-between" style={{ marginBottom: 6 }}>
          <span className="badge badge-orange">{restaurant.cuisine_type}</span>
          <span className={`badge ${restaurant.is_available ? 'badge-success' : 'badge-error'}`}>
            {restaurant.is_available ? 'Open' : 'Closed'}
          </span>
        </div>
        <h3 style={{ fontSize: '1.08rem', marginBottom: 6 }}>{restaurant.name}</h3>
        <p className="muted" style={{ fontSize: '0.86rem', marginBottom: 14, flex: 1 }}>
          {restaurant.description?.slice(0, 90)}{restaurant.description?.length > 90 ? '...' : ''}
        </p>
        <div className="row-between">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontWeight: 600 }}>
            <Star size={15} fill="#f97316" color="#f97316" /> {Number(restaurant.rating).toFixed(1)}
          </span>
          <Link to={`/restaurants/${restaurant.id}`} className="btn btn-primary btn-sm">
            View Menu
          </Link>
        </div>
      </div>
    </article>
  );
}
