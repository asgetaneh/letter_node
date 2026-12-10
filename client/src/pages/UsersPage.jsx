import { useEffect, useState } from 'react';
import api from '../api/client';

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState({ email: '', password: '', fullName: '', roleIds: [] });

  const loadData = async () => {
    const [uRes, rRes] = await Promise.all([api.get('/users'), api.get('/roles')]);
    setUsers(uRes.data);
    setRoles(rRes.data);
  };
  useEffect(() => { loadData(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    await api.post('/users', form);
    setIsModalOpen(false);
    setForm({ email: '', password: '', fullName: '', roleIds: [] });
    loadData();
  };

  const handleDelete = async (id) => {
    if(window.confirm('Delete user?')) {
      await api.delete(`/users/${id}`);
      loadData();
    }
  };

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between' }}>
        <div>
          <h1>Users</h1>
          <p>Manage system accounts and their roles.</p>
        </div>
        <button className="btn-primary" onClick={() => setIsModalOpen(true)}>+ Add User</button>
      </div>

      <div className="data-table-container">
        <table className="data-table">
          <thead><tr><th>Email</th><th>Name</th><th>Roles</th><th>Actions</th></tr></thead>
          <tbody>
            {users.map(u => (
              <tr key={u._id || u.id}>
                <td>{u.email}</td>
                <td>{u.fullName || '-'}</td>
                <td>
                  {u.roles?.map(r => <span key={r._id} className="badge">{r.name}</span>)}
                </td>
                <td><button className="btn-danger" onClick={() => handleDelete(u._id || u.id)}>Delete</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h2>Create User</h2>
            <form onSubmit={handleCreate}>
              <div className="form-group">
                <label>Email</label>
                <input type="email" required value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
              </div>
              <div className="form-group">
                <label>Password</label>
                <input type="password" required value={form.password} onChange={e => setForm({...form, password: e.target.value})} />
              </div>
              <div className="form-group">
                <label>Full Name</label>
                <input value={form.fullName} onChange={e => setForm({...form, fullName: e.target.value})} />
              </div>
              <div className="form-group">
                <label>Assign Roles</label>
                {roles.map(r => (
                  <label key={r._id} style={{ display: 'flex', gap: '8px', marginTop: '8px', fontWeight: 'normal' }}>
                    <input type="checkbox" 
                      checked={form.roleIds.includes(r._id)}
                      onChange={(e) => {
                        const newIds = e.target.checked ? [...form.roleIds, r._id] : form.roleIds.filter(id => id !== r._id);
                        setForm({...form, roleIds: newIds});
                      }}
                    />
                    {r.name}
                  </label>
                ))}
              </div>
              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={() => setIsModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn-primary">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}