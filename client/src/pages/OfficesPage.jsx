import { useEffect, useState } from 'react';
import api from '../api/client';

export default function OfficesPage() {
  const [offices, setOffices] = useState([]);
  const [users, setUsers] = useState([]);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  
  // Form state
  const [form, setForm] = useState({
    name: '', code: '', description: '', parent: '',
    director: '', manager: '', staff: []
  });

  const loadData = async () => {
    try {
      const [offRes, userRes] = await Promise.all([
        api.get('/offices'), 
        api.get('/users') // Fetch all users for assignment
      ]);
      setOffices(offRes.data);
      setUsers(userRes.data);
    } catch (err) {
      console.error("Failed to load data", err);
    }
  };

  useEffect(() => { loadData(); }, []);

  const openCreateModal = () => {
    setEditingId(null);
    setForm({ name: '', code: '', description: '', parent: '', director: '', manager: '', staff: [] });
    setIsModalOpen(true);
  };

  const openEditModal = (office) => {
    setEditingId(office._id);
    setForm({
      name: office.name,
      code: office.code,
      description: office.description || '',
      parent: office.parent ? office.parent._id : '',
      director: office.director ? office.director._id : '',
      manager: office.manager ? office.manager._id : '',
      staff: office.staff ? office.staff.map(s => s._id) : []
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      director: form.director || null,
      manager: form.manager || null,
    };

    try {
      if (editingId) {
        await api.put(`/offices/${editingId}`, payload);
      } else {
        await api.post('/offices', payload);
      }
      setIsModalOpen(false);
      loadData();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to save office');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this office?')) {
      try {
        await api.delete(`/offices/${id}`);
        loadData();
      } catch (err) {
        alert(err.response?.data?.error || 'Failed to delete');
      }
    }
  };

  const handleStaffChange = (userId) => {
    setForm(prev => {
      const isSelected = prev.staff.includes(userId);
      return {
        ...prev,
        staff: isSelected 
          ? prev.staff.filter(id => id !== userId)
          : [...prev.staff, userId]
      };
    });
  };

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between' }}>
        <div>
          <h1>Office Management</h1>
          <p>Manage organizational hierarchy, managers, and staff.</p>
        </div>
        <button className="btn-primary" onClick={openCreateModal}>+ Add Office</button>
      </div>

      <div className="data-table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Office Details</th>
              <th>Hierarchy</th>
              <th>Leadership</th>
              <th>Staff Count</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {offices.map(o => (
              <tr key={o._id}>
                <td>
                  <strong>{o.name}</strong> <span className="badge" style={{ fontSize: '10px' }}>{o.code}</span>
                  <div style={{ fontSize: '12px', color: '#64748b' }}>{o.description}</div>
                </td>
                <td>
                  <div style={{ fontSize: '13px' }}><strong>Parent:</strong> {o.parent ? o.parent.name : 'Top Level'}</div>
                  <div style={{ fontSize: '12px', color: '#64748b' }}>Has {o.child_office_id?.length || 0} direct sub-offices</div>
                </td>
                <td>
                  <div style={{ fontSize: '13px' }}><strong>Director:</strong> {o.director ? o.director.fullName : '-'}</div>
                  <div style={{ fontSize: '13px' }}><strong>Manager:</strong> {o.manager ? o.manager.fullName : '-'}</div>
                </td>
                <td>
                  <span className="badge" style={{ background: '#f1f5f9', color: '#334155' }}>
                    {o.staff?.length || 0} Members
                  </span>
                </td>
                <td>
                  <button className="btn-secondary" style={{ marginRight: '8px' }} onClick={() => openEditModal(o)}>Edit</button>
                  <button className="btn-danger" onClick={() => handleDelete(o._id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ width: '700px', maxWidth: '95%', maxHeight: '90vh', overflowY: 'auto' }}>
            <h2>{editingId ? 'Edit Office' : 'Create Office'}</h2>
            
            <form onSubmit={handleSubmit} style={{ marginTop: '20px' }}>
              
              {/* BASIC INFO */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                <div className="form-group">
                  <label>Office Name</label>
                  <input required value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
                </div>
                <div className="form-group">
                  <label>Office Code</label>
                  <input required value={form.code} onChange={e => setForm({...form, code: e.target.value})} />
                </div>
              </div>

              <div className="form-group">
                <label>Description</label>
                <input value={form.description} onChange={e => setForm({...form, description: e.target.value})} />
              </div>

              {/* HIERARCHY (Only on Create) */}
              {!editingId && (
                <div className="form-group" style={{ background: '#f8fafc', padding: '15px', borderRadius: '8px' }}>
                  <label>Parent Office (Leave empty for Top-Level)</label>
                  <select value={form.parent} onChange={e => setForm({...form, parent: e.target.value})}>
                    <option value="">-- None (Top Level) --</option>
                    {offices.map(o => (
                      <option key={o._id} value={o._id}>{o.name}</option>
                    ))}
                  </select>
                  <small style={{ color: '#64748b' }}>Child office IDs will be automatically linked.</small>
                </div>
              )}

              {/* LEADERSHIP */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginTop: '15px' }}>
                <div className="form-group">
                  <label>Office Director</label>
                  <select value={form.director} onChange={e => setForm({...form, director: e.target.value})}>
                    <option value="">-- Unassigned --</option>
                    {users.map(u => <option key={u._id} value={u._id}>{u.fullName || u.email}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Office Manager</label>
                  <select value={form.manager} onChange={e => setForm({...form, manager: e.target.value})}>
                    <option value="">-- Unassigned --</option>
                    {users.map(u => <option key={u._id} value={u._id}>{u.fullName || u.email}</option>)}
                  </select>
                </div>
              </div>

              {/* STAFF ASSIGNMENT */}
              <div className="form-group" style={{ marginTop: '15px', border: '1px solid #e2e8f0', padding: '15px', borderRadius: '8px' }}>
                <label>Assign Staff Members ({form.staff.length} selected)</label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px', marginTop: '10px', maxHeight: '150px', overflowY: 'auto' }}>
                  {users.map(u => (
                    <label key={u._id} style={{ display: 'flex', gap: '8px', alignItems: 'center', fontSize: '13px', fontWeight: 'normal' }}>
                      <input 
                        type="checkbox" 
                        checked={form.staff.includes(u._id)} 
                        onChange={() => handleStaffChange(u._id)} 
                      />
                      {u.fullName || u.email}
                    </label>
                  ))}
                </div>
              </div>

              <div className="modal-actions" style={{ marginTop: '24px' }}>
                <button type="button" className="btn-secondary" onClick={() => setIsModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn-primary">Save Office</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}