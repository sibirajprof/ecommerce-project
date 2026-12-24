import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { productService } from '../services/productService';
import { unwrapList } from '../services/api';
import ProductCard from '../components/ProductCard';
import { SkeletonGrid } from '../components/Loader';

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [ordering, setOrdering] = useState('-created_at');

  useEffect(() => {
    productService.listCategories().then(({ data }) => setCategories(unwrapList(data))).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = { ordering };
    if (search.trim()) params.search = search.trim();
    if (category) params.category = category;

    productService
      .listProducts(params)
      .then(({ data }) => setProducts(unwrapList(data)))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [search, category, ordering]);

  const handleCategoryChange = (val) => {
    setCategory(val);
    const next = new URLSearchParams(searchParams);
    if (val) next.set('category', val);
    else next.delete('category');
    setSearchParams(next);
  };

  return (
    <div className="container page-wrapper">
      <div className="section-header">
        <div>
          <h1 className="section-title">Online Product Store</h1>
          <p className="section-subtitle">Search, filter by category, and add items straight to your cart.</p>
        </div>
      </div>

      <div className="filter-bar">
        <input
          className="form-input"
          placeholder="Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select className="form-select" value={category} onChange={(e) => handleCategoryChange(e.target.value)}>
          <option value="">All Categories</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select className="form-select" value={ordering} onChange={(e) => setOrdering(e.target.value)}>
          <option value="-created_at">Newest First</option>
          <option value="price">Price: Low to High</option>
          <option value="-price">Price: High to Low</option>
        </select>
      </div>

      {loading ? <SkeletonGrid count={8} /> : products.length === 0 ? (
        <div className="empty-state">
          <h3>No products found</h3>
          <p className="muted">Try adjusting your search or category filter.</p>
        </div>
      ) : (
        <div className="grid-4">
          {products.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
    </div>
  );
}
