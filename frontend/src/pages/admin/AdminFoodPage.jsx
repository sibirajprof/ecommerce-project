import { useEffect, useState } from 'react';
import { Plus, Trash2, Edit2 } from 'lucide-react';
import { restaurantService } from '../../services/restaurantService';
import { formatINR, unwrapList } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import Modal from '../../components/Modal';

export default function AdminFoodPage() {
  const { addToast } = useToast();
  const [items, setItems] = useState([]);
  const [restaurants, setRestaurants] = useState([]);
  const [categories, setCategories] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [form, setForm] = useState({ name: '', restaurant: '', category: '', description: '', price: '', is_veg: true, is_available: true, is_featured: false });

  const load = () => {
    restaurantService.listFoodItems().then(({ data }) => setItems(unwrapList(data)));
    restaurantService.listRestaurants().then(({ data }) => setRestaurants(unwrapList(data)));
    restaurantService.listFoodCategories().then(({ data }) => setCategories(unwrapList(data)));
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => {
    setEditing(null);
    setImageFile(null);
    setForm({ name: '', restaurant: restaurants[0]?.id || '', category: categories[0]?.id || '', description: '', price: '', is_veg: true, is_available: true, is_featured: false });
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setImageFile(null);
    setForm({
      name: item.name,
      restaurant: item.restaurant,
      category: item.category,
      description: item.description,
      price: item.price,
      is_veg: item.is_veg,
      is_available: item.is_available,
      is_featured: item.is_featured,
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    if (imageFile) fd.append('image', imageFile);
    try {
      if (editing) await restaurantService.updateFoodItem(editing.id, fd);
      else await restaurantService.createFoodItem(fd);
      addToast(editing ? 'Food item updated.' : 'Food item added.', 'success');
      setModalOpen(false);
      load();
    } catch {
      addToast('Failed to save food item.', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this dish?')) return;
    await restaurantService.deleteFoodItem(id);
    addToast('Food item deleted.', 'info');
    load();
  };

  return (
    <div>
      <div className="row-between" style={{ marginBottom: 20 }}>
        <h1 className="section-title">Food Menu Management</h1>
        <button className="btn btn-accent" onClick={openCreate}><Plus size={16} /> Add Dish</button>
      </div>

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr><th>Dish</th><th>Restaurant</th><th>Category</th><th>Price</th><th>Status</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id}>
                <td><strong>{item.name}</strong></td>
                <td>{item.restaurant_name}</td>
                <td>{item.category_name}</td>
                <td>{formatINR(item.price)}</td>
                <td><span className={`badge ${item.is_available ? 'badge-success' : 'badge-error'}`}>{item.is_available ? 'Available' : 'Unavailable'}</span></td>
                <td style={{ display: 'flex', gap: 8 }}>
                  <button className="btn btn-outline btn-sm" onClick={() => openEdit(item)}><Edit2 size={14} /></button>
                  <button className="btn btn-danger btn-sm" onClick={() => handleDelete(item.id)}><Trash2 size={14} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={modalOpen} title={editing ? 'Edit Dish' : 'Add Dish'} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSave}>
          <div className="form-group">
            <label className="form-label">Dish Name</label>
            <input className="form-input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div className="grid-2" style={{ gap: 12 }}>
            <div className="form-group">
              <label className="form-label">Restaurant</label>
              <select className="form-select" required value={form.restaurant} onChange={(e) => setForm({ ...form, restaurant: e.target.value })}>
                {restaurants.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Category</label>
              <select className="form-select" required value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Price (₹)</label>
            <input type="number" step="0.01" className="form-input" required value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea className="form-textarea" required value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Image</label>
            <input type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files[0])} />
          </div>
          <div style={{ display: 'flex', gap: 18, marginBottom: 16 }}>
            <label><input type="checkbox" checked={form.is_veg} onChange={(e) => setForm({ ...form, is_veg: e.target.checked })} /> Veg</label>
            <label><input type="checkbox" checked={form.is_available} onChange={(e) => setForm({ ...form, is_available: e.target.checked })} /> Available</label>
            <label><input type="checkbox" checked={form.is_featured} onChange={(e) => setForm({ ...form, is_featured: e.target.checked })} /> Featured</label>
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Save Dish</button>
        </form>
      </Modal>
    </div>
  );
}
