import { useEffect, useState } from 'react';
import api from '../api/client';

export default function RolesPage() {
  const [roles, setRoles] = useState([]);
  const [allPerms, setAllPerms] = useState([]);
  
  // Modal & Form State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null); // null = Create mode, string = Edit mode
  const [form, setForm] = useState({ name: '', permissions: [] });
  const [newPermCode, setNewPermCode] = useState(''); // For quick-add permission

  const loadData = async () => {
    try {
      const [rRes, pRes] = await Promise.all([api.get('/roles'), api.get('/permissions')]);
      setRoles(rRes.data);
      setAllPerms(pRes.data);
    } catch (err) {
      console.error("Failed to load roles/permissions", err);
    }
  };

  useEffect(() => { loadData(); }, []);

  // --- ACTIONS ---
  const openCreateModal = () => {
    setEditingId(null);
    setForm({ name: '', permissions: [] });
    setIsModalOpen(true);
  };

  const openEditModal = (role) => {
    setEditingId(role._id);
    setForm({ name: role.name, permissions: [...role.permissions] });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
    setForm({ name: '', permissions: [] });
    setNewPermCode('');
  };

  const togglePerm = (code) => {
    setForm(prev => ({
      ...prev,
      permissions: prev.permissions.includes(code)
        ? prev.permissions.filter(c => c !== code)
        : [...prev.permissions, code]
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        // Update existing role
        await api.put(`/roles/${editingId}`, { permissions: form.permissions });
      } else {
        // Create new role
        await api.post('/roles', form);
      }
      closeModal();
      loadData();
    } catch (err) {
      alert(err.response?.data?.error || 'Action failed');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this role? Users with this role will lose its permissions.')) {
      try {
        await api.delete(`/roles/${id}`);
        loadData();
      } catch (err) {
        alert(err.response?.data?.error || 'Failed to delete role');
      }
    }
  };

  // --- QUICK ADD PERMISSION ---
  const handleQuickAddPerm = async () => {
    if (!newPermCode) return;
    try {
      const res = await api.post('/permissions', { code: newPermCode, description: 'Created from Role UI' });
      // Add to global list and auto-check it
      setAllPerms([...allPerms, res.data]);
      setForm(prev => ({ ...prev, permissions: [...prev.permissions, res.data.code] }));
      setNewPermCode('');
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to create permission');
    }
  };

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between' }}>
        <div>
          <h1>Roles & Permissions</h1>
          <p>Group permissions into roles and assign them to users.</p>
        </div>
        <button className="btn-primary" onClick={openCreateModal}>+ Create Role</button>
      </div>

      <div className="data-table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Role Name</th>
              <th>Permissions</th>
              <th style={{ width: '150px' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {roles.map(r => (
              <tr key={r._id}>
                <td><strong>{r.name}</strong></td>
                <td>
                  {r.permissions.length === 0 && <span style={{ color: '#94a3b8' }}>No permissions</span>}
                  {r.permissions.map(p => (
                    <span key={p} className="badge" style={{ marginRight: '4px', marginBottom: '4px', display: 'inline-block' }}>
                      {p}
                    </span>
                  ))}
                </td>
                <td>
                  <button className="btn-secondary" style={{ marginRight: '8px' }} onClick={() => openEditModal(r)}>
                    Edit
                  </button>
                  <button className="btn-danger" onClick={() => handleDelete(r._id)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* CREATE / EDIT MODAL */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ width: '600px', maxWidth: '95%' }}>
            <h2 style={{ marginBottom: '20px' }}>{editingId ? 'Edit Role Permissions' : 'Create New Role'}</h2>
            
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Role Name</label>
                <input 
                  required 
                  value={form.name} 
                  onChange={e => setForm({...form, name: e.target.value})} 
                  disabled={!!editingId} // Disable name editing if updating
                  placeholder="e.g. HR Manager"
                />
                {editingId && <small style={{ color: '#64748b' }}>Role name cannot be changed.</small>}
              </div>

              <div className="form-group" style={{ marginTop: '24px' }}>
                <label style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Assign Permissions</span>
                  <span style={{ fontSize: '12px', color: '#64748b' }}>{form.permissions.length} selected</span>
                </label>
                
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginTop: '10px', maxHeight: '250px', overflowY: 'auto', paddingRight: '10px' }}>
                  {allPerms.map(p => (
                    <label key={p.code} style={{ display: 'flex', gap: '8px', alignItems: 'center', fontWeight: 'normal', padding: '8px', background: '#f8fafc', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
                      <input 
                        type="checkbox" 
                        checked={form.permissions.includes(p.code)} 
                        onChange={() => togglePerm(p.code)} 
                      />
                      <span style={{ fontSize: '13px' }}>{p.code}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* QUICK ADD PERMISSION */}
              <div style={{ marginTop: '20px', padding: '15px', background: '#eff6ff', borderRadius: '8px', border: '1px dashed #bfdbfe' }}>
                <label style={{ fontSize: '13px', fontWeight: 'bold', color: '#1e40af', display: 'block', marginBottom: '8px' }}>
                  Missing a permission? Add it directly:
                </label>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <input 
                    placeholder="e.g. office.create" 
                    value={newPermCode} 
                    onChange={e => setNewPermCode(e.target.value)} 
                    style={{ flex: 1, padding: '8px', border: '1px solid #cbd5e1', borderRadius: '4px' }}
                  />
                  <button type="button" className="btn-primary" onClick={handleQuickAddPerm} style={{ padding: '8px 16px' }}>
                    Add
                  </button>
                </div>
              </div>

              <div className="modal-actions" style={{ marginTop: '24px' }}>
                <button type="button" className="btn-secondary" onClick={closeModal}>Cancel</button>
                <button type="submit" className="btn-primary">{editingId ? 'Save Changes' : 'Create Role'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}