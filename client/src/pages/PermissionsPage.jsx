import { useEffect, useState } from 'react';
import api from '../api/client';

export default function PermissionsPage() {
  const [perms, setPerms] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState({ code: '', description: '' });

  const loadPerms = () => api.get('/permissions').then(res => setPerms(res.data));
  useEffect(() => { loadPerms(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    await api.post('/permissions', form);
    setIsModalOpen(false);
    setForm({ code: '', description: '' });
    loadPerms();
  };

  const handleDelete = async (id) => {
    if(window.confirm('Delete this permission?')) {
      await api.delete(`/permissions/${id}`);
      loadPerms();
    }
  };

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between' }}>
        <div>
          <h1>Permissions</h1>
          <p>Define system actions (e.g., user.create, role.manage).</p>
        </div>
        <button className="btn-primary" onClick={() => setIsModalOpen(true)}>+ Add Permission</button>
      </div>

      <div className="data-table-container">
        <table className="data-table">
          <thead><tr><th>Code</th><th>Description</th><th>Actions</th></tr></thead>
          <tbody>
            {perms.map(p => (
              <tr key={p._id}>
                <td><strong>{p.code}</strong></td>
                <td>{p.description}</td>
                <td><button className="btn-danger" onClick={() => handleDelete(p._id)}>Delete</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h2>Add Permission</h2>
            <form onSubmit={handleCreate}>
              <div className="form-group">
                <label>Code (e.g. archive.delete)</label>
                <input required value={form.code} onChange={e => setForm({...form, code: e.target.value})} />
              </div>
              <div className="form-group">
                <label>Description</label>
                <input value={form.description} onChange={e => setForm({...form, description: e.target.value})} />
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