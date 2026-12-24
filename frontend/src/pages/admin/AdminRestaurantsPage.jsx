import { useEffect, useState } from 'react';
import { Plus, Trash2, Edit2 } from 'lucide-react';
import { restaurantService } from '../../services/restaurantService';
import { unwrapList } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import Modal from '../../components/Modal';

export default function AdminRestaurantsPage() {
  const { addToast } = useToast();
  const [restaurants, setRestaurants] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [form, setForm] = useState({ name: '', cuisine_type: '', description: '', address: '', phone: '', rating: '4.3', is_available: true, is_featured: false });

  const load = () => {
    restaurantService.listRestaurants().then(({ data }) => setRestaurants(unwrapList(data)));
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => {
    setEditing(null);
    setImageFile(null);
    setForm({ name: '', cuisine_type: '', description: '', address: '', phone: '', rating: '4.3', is_available: true, is_featured: false });
    setModalOpen(true);
  };

  const openEdit = (r) => {
    setEditing(r);
    setImageFile(null);
    setForm({
      name: r.name,
      cuisine_type: r.cuisine_type,
      description: r.description,
      address: r.address,
      phone: r.phone || '',
      rating: r.rating,
      is_available: r.is_available,
      is_featured: r.is_featured,
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    if (imageFile) fd.append('image', imageFile);
    try {
      if (editing) await restaurantService.updateRestaurant(editing.id, fd);
      else await restaurantService.createRestaurant(fd);
      addToast(editing ? 'Restaurant updated.' : 'Restaurant added.', 'success');
      setModalOpen(false);
      load();
    } catch {
      addToast('Failed to save restaurant.', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this restaurant and its menu?')) return;
    await restaurantService.deleteRestaurant(id);
    addToast('Restaurant deleted.', 'info');
    load();
  };

  return (
    <div>
      <div className="row-between" style={{ marginBottom: 20 }}>
        <h1 className="section-title">Restaurant Management</h1>
        <button className="btn btn-accent" onClick={openCreate}><Plus size={16} /> Add Restaurant</button>
      </div>

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr><th>Name</th><th>Cuisine</th><th>Rating</th><th>Status</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {restaurants.map((r) => (
              <tr key={r.id}>
                <td><strong>{r.name}</strong></td>
                <td>{r.cuisine_type}</td>
                <td>{Number(r.rating).toFixed(1)}</td>
                <td><span className={`badge ${r.is_available ? 'badge-success' : 'badge-error'}`}>{r.is_available ? 'Open' : 'Closed'}</span></td>
                <td style={{ display: 'flex', gap: 8 }}>
                  <button className="btn btn-outline btn-sm" onClick={() => openEdit(r)}><Edit2 size={14} /></button>
                  <button className="btn btn-danger btn-sm" onClick={() => handleDelete(r.id)}><Trash2 size={14} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={modalOpen} title={editing ? 'Edit Restaurant' : 'Add Restaurant'} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSave}>
          <div className="form-group">
            <label className="form-label">Name</label>
            <input className="form-input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div className="grid-2" style={{ gap: 12 }}>
            <div className="form-group">
              <label className="form-label">Cuisine Type</label>
              <input className="form-input" required value={form.cuisine_type} onChange={(e) => setForm({ ...form, cuisine_type: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Phone</label>
              <input className="form-input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Address</label>
            <input className="form-input" required value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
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
            <label><input type="checkbox" checked={form.is_available} onChange={(e) => setForm({ ...form, is_available: e.target.checked })} /> Available</label>
            <label><input type="checkbox" checked={form.is_featured} onChange={(e) => setForm({ ...form, is_featured: e.target.checked })} /> Featured</label>
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Save Restaurant</button>
        </form>
      </Modal>
    </div>
  );
}
