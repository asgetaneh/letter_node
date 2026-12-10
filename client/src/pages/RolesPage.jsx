import { useEffect, useState } from 'react';
import api from '../api/client';

export default function RolesPage() {
  const [roles, setRoles] = useState([]);
  const [allPerms, setAllPerms] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState({ name: '', permissions: [] });

  const loadData = async () => {
    const [rRes, pRes] = await Promise.all([api.get('/roles'), api.get('/permissions')]);
    setRoles(rRes.data);
    setAllPerms(pRes.data);
  };
  useEffect(() => { loadData(); }, []);

  const togglePerm = (code) => {
    setForm(prev => ({
      ...prev,
      permissions: prev.permissions.includes(code)
        ? prev.permissions.filter(c => c !== code)
        : [...prev.permissions, code]
    }));
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    await api.post('/roles', form);
    setIsModalOpen(false);
    setForm({ name: '', permissions: [] });
    loadData();
  };

  const handleDelete = async (id) => {
    if(window.confirm('Delete role?')) {
      await api.delete(`/roles/${id}`);
      loadData();
    }
  };

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between' }}>
        <div>
          <h1>Roles</h1>
          <p>Group permissions into roles.</p>
        </div>
        <button className="btn-primary" onClick={() => setIsModalOpen(true)}>+ Add Role</button>
      </div>

      <div className="data-table-container">
        <table className="data-table">
          <thead><tr><th>Role Name</th><th>Permissions</th><th>Actions</th></tr></thead>
          <tbody>
            {roles.map(r => (
              <tr key={r._id}>
                <td><strong>{r.name}</strong></td>
                <td>
                  {r.permissions.map(p => (
                    <span key={p} className="badge" style={{ marginRight: '4px' }}>{p}</span>
                  ))}
                </td>
                <td><button className="btn-danger" onClick={() => handleDelete(r._id)}>Delete</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ width: '500px' }}>
            <h2>Create Role</h2>
            <form onSubmit={handleCreate}>
              <div className="form-group">
                <label>Role Name</label>
                <input required value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
              </div>
              <div className="form-group">
                <label>Assign Permissions</label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginTop: '10px' }}>
                  {allPerms.map(p => (
                    <label key={p.code} style={{ display: 'flex', gap: '8px', alignItems: 'center', fontWeight: 'normal' }}>
                      <input type="checkbox" checked={form.permissions.includes(p.code)} onChange={() => togglePerm(p.code)} />
                      {p.code}
                    </label>
                  ))}
                </div>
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