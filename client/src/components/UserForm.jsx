// client/src/components/UserForm.jsx
import { useState, useEffect } from 'react';
import api from '../api/client';

export default function UserForm({ initial, onSaved, onCancel }) {
  const [form, setForm] = useState({
    email: initial?.email || '',
    fullName: initial?.full_name || '',
    password: '',
    roleIds: initial?.roles?.map(r => r.id) || [],
  });
  const [roles, setRoles] = useState([]);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/roles').then(res => setRoles(res.data)).catch(() => {});
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm(f => ({ ...f, [name]: type === 'checkbox' ? checked : value }));
  };

  const toggleRole = (roleId) => {
    setForm(f => ({
      ...f,
      roleIds: f.roleIds.includes(roleId)
        ? f.roleIds.filter(id => id !== roleId)
        : [...f.roleIds, roleId],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      if (initial) {
        await api.put(`/users/${initial.id}`, {
          email: form.email,
          fullName: form.fullName,
          ...(form.password && { password: form.password }),
        });
        await api.post(`/users/${initial.id}/roles`, { roleIds: form.roleIds });
      } else {
        await api.post('/users', {
          email: form.email,
          fullName: form.fullName,
          password: form.password,
          roleIds: form.roleIds,
        });
      }
      onSaved?.();
    } catch (err) {
      setError(err.response?.data?.error || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="user-form">
      <h3>{initial ? 'Edit User' : 'Create User'}</h3>

      {error && <div className="error">{error}</div>}

      <label>Email
        <input name="email" type="email" value={form.email}
               onChange={handleChange} required />
      </label>

      <label>Full Name
        <input name="fullName" value={form.fullName} onChange={handleChange} />
      </label>

      <label>{initial ? 'New Password (leave blank to keep)' : 'Password'}
        <input name="password" type="password" value={form.password}
               onChange={handleChange} required={!initial} minLength={8} />
      </label>

      <fieldset style={{ marginTop: '15px', border: '1px solid #ccc', padding: '10px' }}>
        <legend>Assign Roles</legend>
        {roles.map(role => (
          <label key={role._id} style={{ display: 'block', margin: '5px 0' }}>
            <input 
              type="checkbox"
              checked={form.roleIds.includes(role._id)}
              onChange={(e) => {
                const newRoleIds = e.target.checked
                  ? [...form.roleIds, role._id]
                  : form.roleIds.filter(id => id !== role._id);
                setForm({ ...form, roleIds: newRoleIds });
              }}
            />
            {role.name}
          </label>
        ))}
      </fieldset>



      <div className="actions">
        <button type="button" onClick={onCancel}>Cancel</button>
        <button type="submit" disabled={saving}>
          {saving ? 'Saving…' : 'Save'}
        </button>
      </div>
    </form>
  );
}