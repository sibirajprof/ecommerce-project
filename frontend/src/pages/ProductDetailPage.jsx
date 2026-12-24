import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Package, ShoppingCart } from 'lucide-react';
import { productService } from '../services/productService';
import { useCart } from '../context/CartContext';
import { formatINR } from '../services/api';
import Loader from '../components/Loader';

export default function ProductDetailPage() {
  const { id } = useParams();
  const { addProductToCart } = useCart();
  const [product, setProduct] = useState(null);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    productService
      .getProduct(id)
      .then(({ data }) => setProduct(data))
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Loader text="Loading product details..." />;
  if (!product) return <div className="container page-wrapper"><div className="empty-state"><h3>Product not found</h3></div></div>;

  return (
    <div className="container page-wrapper">
      <Link to="/products" className="btn btn-outline btn-sm" style={{ marginBottom: 20 }}>
        <ArrowLeft size={15} /> Back to Products
      </Link>
      <div className="card" style={{ padding: 28 }}>
        <div className="grid-2" style={{ gap: 36, alignItems: 'center' }}>
          <div className="media-box" style={{ height: 380, borderRadius: 12 }}>
            {product.image ? <img src={product.image} alt={product.name} /> : <Package size={64} opacity={0.35} />}
          </div>
          <div>
            <span className="badge badge-navy" style={{ marginBottom: 12 }}>{product.category_name}</span>
            <h1 style={{ fontSize: '2rem', marginBottom: 12 }}>{product.name}</h1>
            <p className="muted" style={{ marginBottom: 18 }}>{product.description}</p>
            <div className="price" style={{ fontSize: '1.8rem', marginBottom: 16 }}>{formatINR(product.price)}</div>
            <div style={{ marginBottom: 22 }}>
              <span className={`badge ${product.in_stock ? 'badge-success' : 'badge-error'}`}>
                {product.in_stock ? `In Stock (${product.stock} available)` : 'Out of Stock'}
              </span>
            </div>
            {product.in_stock && (
              <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
                <input
                  type="number"
                  min={1}
                  max={product.stock}
                  value={qty}
                  onChange={(e) => setQty(Math.max(1, Math.min(product.stock, Number(e.target.value) || 1)))}
                  className="form-input"
                  style={{ width: 96 }}
                />
                <button className="btn btn-accent btn-lg" onClick={() => addProductToCart(product.id, qty)}>
                  <ShoppingCart size={18} /> Add to Cart
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
