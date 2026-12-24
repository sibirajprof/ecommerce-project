import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { authService } from '../services/authService';

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const { addToast } = useToast();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    first_name: '',
    last_name: '',
    username: '',
    phone: '',
    address_line: '',
    city: '',
    state: '',
    postal_code: '',
  });

  useEffect(() => {
    if (user) {
      setForm({
        first_name: user.first_name || '',
        last_name: user.last_name || '',
        username: user.username || '',
        phone: user.profile?.phone || '',
        address_line: user.profile?.address_line || '',
        city: user.profile?.city || '',
        state: user.profile?.state || '',
        postal_code: user.profile?.postal_code || '',
      });
    }
  }, [user]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await authService.updateProfile({
        first_name: form.first_name,
        last_name: form.last_name,
        username: form.username,
        profile: {
          phone: form.phone,
          address_line: form.address_line,
          city: form.city,
          state: form.state,
          postal_code: form.postal_code,
        },
      });
      await refreshUser();
      addToast('Profile updated!', 'success');
    } catch {
      addToast('Could not update profile.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="container page-wrapper">
      <div className="card" style={{ maxWidth: 640, margin: '0 auto', padding: 30 }}>
        <div className="row-between" style={{ marginBottom: 20 }}>
          <div>
            <h2>My Profile</h2>
            <p className="muted">{user?.email}</p>
          </div>
          <span className="badge badge-navy">{user?.role}</span>
        </div>

        <form onSubmit={handleSave}>
          <div className="grid-2" style={{ gap: 12 }}>
            <div className="form-group">
              <label className="form-label">First Name</label>
              <input className="form-input" value={form.first_name} onChange={(e) => setForm({ ...form, first_name: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Last Name</label>
              <input className="form-input" value={form.last_name} onChange={(e) => setForm({ ...form, last_name: e.target.value })} />
            </div>
          </div>
          <div className="grid-2" style={{ gap: 12 }}>
            <div className="form-group">
              <label className="form-label">Username</label>
              <input className="form-input" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Phone</label>
              <input className="form-input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Default Delivery Address</label>
            <textarea className="form-textarea" value={form.address_line} onChange={(e) => setForm({ ...form, address_line: e.target.value })} />
          </div>
          <div className="grid-3" style={{ gap: 12 }}>
            <div className="form-group">
              <label className="form-label">City</label>
              <input className="form-input" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">State</label>
              <input className="form-input" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Postal Code</label>
              <input className="form-input" value={form.postal_code} onChange={(e) => setForm({ ...form, postal_code: e.target.value })} />
            </div>
          </div>
          <button type="submit" className="btn btn-primary btn-lg" disabled={saving}>
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </div>
    </div>
  );
}
