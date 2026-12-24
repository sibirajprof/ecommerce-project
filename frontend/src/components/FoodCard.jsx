import { Plus, Utensils } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatINR } from '../services/api';

export default function FoodCard({ item }) {
  const { addFoodToCart } = useCart();
  const canOrder = item.is_available && item.restaurant_available !== false;

  return (
    <article className="card card-hover" style={{ display: 'flex', flexDirection: 'column' }}>
      <div className="media-box">
        {item.image ? (
          <img src={item.image} alt={item.name} />
        ) : (
          <Utensils size={38} opacity={0.45} />
        )}
      </div>
      <div className="card-body" style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
        <div className="row-between" style={{ marginBottom: 6 }}>
          <span className={`badge ${item.is_veg ? 'badge-success' : 'badge-error'}`}>
            {item.is_veg ? 'Veg' : 'Non-Veg'}
          </span>
          <span className="muted" style={{ fontSize: '0.78rem' }}>{item.category_name}</span>
        </div>
        <h3 style={{ fontSize: '1.02rem', marginBottom: 4 }}>{item.name}</h3>
        <span className="muted" style={{ fontSize: '0.8rem', marginBottom: 8 }}>{item.restaurant_name}</span>
        <p className="muted" style={{ fontSize: '0.84rem', marginBottom: 14, flex: 1 }}>
          {item.description?.slice(0, 72)}{item.description?.length > 72 ? '...' : ''}
        </p>
        <div className="row-between">
          <span className="price">{formatINR(item.price)}</span>
          <button
            className="btn btn-accent btn-sm"
            disabled={!canOrder}
            onClick={() => addFoodToCart(item.id, 1)}
          >
            <Plus size={15} /> {canOrder ? 'Add' : 'Unavailable'}
          </button>
        </div>
      </div>
    </article>
  );
}
