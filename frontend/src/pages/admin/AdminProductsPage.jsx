import { useEffect, useState } from 'react';
import { Plus, Trash2, Edit2 } from 'lucide-react';
import { productService } from '../../services/productService';
import { formatINR, unwrapList } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import Modal from '../../components/Modal';

export default function AdminProductsPage() {
  const { addToast } = useToast();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [form, setForm] = useState({ name: '', category: '', description: '', price: '', stock: 0, is_featured: false, is_active: true });

  const load = () => {
    productService.listProducts().then(({ data }) => setProducts(unwrapList(data)));
    productService.listCategories().then(({ data }) => setCategories(unwrapList(data)));
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => {
    setEditing(null);
    setImageFile(null);
    setForm({ name: '', category: categories[0]?.id || '', description: '', price: '', stock: 0, is_featured: false, is_active: true });
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setEditing(p);
    setImageFile(null);
    setForm({
      name: p.name,
      category: p.category,
      description: p.description,
      price: p.price,
      stock: p.stock,
      is_featured: p.is_featured,
      is_active: p.is_active,
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    if (imageFile) fd.append('image', imageFile);

    try {
      if (editing) await productService.updateProduct(editing.id, fd);
      else await productService.createProduct(fd);
      addToast(editing ? 'Product updated.' : 'Product added.', 'success');
      setModalOpen(false);
      load();
    } catch {
      addToast('Failed to save product.', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    try {
      await productService.deleteProduct(id);
      addToast('Product deleted.', 'info');
      load();
    } catch {
      addToast('Could not delete product.', 'error');
    }
  };

  return (
    <div>
      <div className="row-between" style={{ marginBottom: 20 }}>
        <h1 className="section-title">Product Management</h1>
        <button className="btn btn-accent" onClick={openCreate}><Plus size={16} /> Add Product</button>
      </div>

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Category</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id}>
                <td><strong>{p.name}</strong></td>
                <td>{p.category_name}</td>
                <td>{formatINR(p.price)}</td>
                <td>{p.stock}</td>
                <td><span className={`badge ${p.is_active ? 'badge-success' : 'badge-error'}`}>{p.is_active ? 'Active' : 'Hidden'}</span></td>
                <td style={{ display: 'flex', gap: 8 }}>
                  <button className="btn btn-outline btn-sm" onClick={() => openEdit(p)}><Edit2 size={14} /></button>
                  <button className="btn btn-danger btn-sm" onClick={() => handleDelete(p.id)}><Trash2 size={14} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={modalOpen} title={editing ? 'Edit Product' : 'Add Product'} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSave}>
          <div className="form-group">
            <label className="form-label">Name</label>
            <input className="form-input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Category</label>
            <select className="form-select" required value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div className="grid-2" style={{ gap: 12 }}>
            <div className="form-group">
              <label className="form-label">Price (₹)</label>
              <input type="number" step="0.01" className="form-input" required value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Stock</label>
              <input type="number" className="form-input" required value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea className="form-textarea" required value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Product Image</label>
            <input type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files[0])} />
          </div>
          <div style={{ display: 'flex', gap: 18, marginBottom: 16 }}>
            <label><input type="checkbox" checked={form.is_featured} onChange={(e) => setForm({ ...form, is_featured: e.target.checked })} /> Featured</label>
            <label><input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} /> Active</label>
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Save Product</button>
        </form>
      </Modal>
    </div>
  );
}
