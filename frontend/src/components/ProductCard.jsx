import { Link } from 'react-router-dom';
import { Package, ShoppingCart } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatINR, resolveMediaUrl } from '../services/api';

export default function ProductCard({ product }) {
  const { addProductToCart } = useCart();
  const imgUrl = resolveMediaUrl(product.image);

  return (
    <article className="card card-hover" style={{ display: 'flex', flexDirection: 'column' }}>
      <Link to={`/products/${product.id}`} className="media-box">
        {imgUrl ? (
          <img src={imgUrl} alt={product.name} loading="lazy" decoding="async" />
        ) : (
          <Package size={40} opacity={0.45} />
        )}
      </Link>
      <div className="card-body" style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
        <div className="row-between" style={{ marginBottom: 6, flexWrap: 'wrap' }}>
          <span className="badge badge-navy">{product.category_name}</span>
          <span className={`badge ${product.in_stock ? 'badge-success' : 'badge-error'}`}>
            {product.in_stock ? 'In Stock' : 'Out of Stock'}
          </span>
        </div>
        <Link to={`/products/${product.id}`}>
          <h3 className="card-title">{product.name}</h3>
        </Link>
        <p className="muted card-desc">
          {product.description?.slice(0, 75)}{product.description?.length > 75 ? '...' : ''}
        </p>
        <div className="row-between card-footer-row">
          <span className="price">{formatINR(product.price)}</span>
          <button
            type="button"
            className="btn btn-accent btn-sm"
            disabled={!product.in_stock}
            onClick={() => addProductToCart(product.id, 1)}
          >
            <ShoppingCart size={15} /> Add
          </button>
        </div>
      </div>
    </article>
  );
}
