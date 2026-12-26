import { Link } from 'react-router-dom';
import { Star, UtensilsCrossed } from 'lucide-react';
import { resolveMediaUrl } from '../services/api';

export default function RestaurantCard({ restaurant }) {
  const imgUrl = resolveMediaUrl(restaurant.image);

  return (
    <article className="card card-hover" style={{ display: 'flex', flexDirection: 'column' }}>
      <div className="media-box">
        {imgUrl ? (
          <img src={imgUrl} alt={restaurant.name} loading="lazy" decoding="async" />
        ) : (
          <UtensilsCrossed size={40} opacity={0.45} />
        )}
      </div>
      <div className="card-body" style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
        <div className="row-between" style={{ marginBottom: 6, flexWrap: 'wrap' }}>
          <span className="badge badge-orange">{restaurant.cuisine_type}</span>
          <span className={`badge ${restaurant.is_available ? 'badge-success' : 'badge-error'}`}>
            {restaurant.is_available ? 'Open' : 'Closed'}
          </span>
        </div>
        <h3 className="card-title">{restaurant.name}</h3>
        <p className="muted card-desc">
          {restaurant.description?.slice(0, 90)}{restaurant.description?.length > 90 ? '...' : ''}
        </p>
        <div className="row-between card-footer-row">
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
