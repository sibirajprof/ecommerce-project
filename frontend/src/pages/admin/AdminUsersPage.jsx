import { useEffect, useState } from 'react';
import { authService } from '../../services/authService';
import { unwrapList } from '../../services/api';
import { useToast } from '../../context/ToastContext';

export default function AdminUsersPage() {
  const { addToast } = useToast();
  const [users, setUsers] = useState([]);

  const load = () => {
    authService.listUsers().then(({ data }) => setUsers(unwrapList(data)));
  };

  useEffect(() => { load(); }, []);

  const toggleActive = async (u) => {
    try {
      await authService.updateUser(u.id, { is_active: !u.is_active });
      addToast('User status updated.', 'success');
      load();
    } catch {
      addToast('Could not update user.', 'error');
    }
  };

  return (
    <div>
      <h1 className="section-title" style={{ marginBottom: 20 }}>User Management</h1>
      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr><th>Email</th><th>Name</th><th>Role</th><th>Status</th><th>Action</th></tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td><strong>{u.email}</strong></td>
                <td>{`${u.first_name || ''} ${u.last_name || ''}`.trim() || u.username}</td>
                <td><span className="badge badge-navy">{u.role}</span></td>
                <td><span className={`badge ${u.is_active ? 'badge-success' : 'badge-error'}`}>{u.is_active ? 'Active' : 'Disabled'}</span></td>
                <td>
                  <button className="btn btn-outline btn-sm" onClick={() => toggleActive(u)}>
                    {u.is_active ? 'Disable' : 'Enable'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
