import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';

export default function TemplatesListPage() {
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const loadTemplates = async () => {
    try {
      const res = await api.get('/templates');
      setTemplates(res.data);
    } catch (err) {
      console.error("Failed to load templates", err);
      alert("Failed to load templates");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTemplates();
  }, []);

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this template? This cannot be undone.')) {
      try {
        await api.delete(`/templates/${id}`);
        loadTemplates(); // Refresh the list
      } catch (err) {
        alert('Failed to delete template');
      }
    }
  };

  if (loading) return <div style={{ padding: '20px' }}>Loading templates...</div>;

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1>Template Library</h1>
          <p>Manage all letter templates in the system.</p>
        </div>
        <button className="btn-primary" onClick={() => navigate('/templates/new')}>
          + Create New Template
        </button>
      </div>

      <div className="data-table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Template Name</th>
              <th>Description</th>
              <th>Fields</th>
              <th>Created Date</th>
              <th style={{ width: '250px' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {templates.length === 0 ? (
              <tr>
                <td colSpan="5" style={{ textAlign: 'center', padding: '30px', color: '#64748b' }}>
                  No templates found. Click "Create New Template" to build one.
                </td>
              </tr>
            ) : (
              templates.map(t => (
                <tr key={t._id}>
                  <td><strong>{t.name}</strong></td>
                  <td>{t.description || '-'}</td>
                  <td>
                    <span className="badge" style={{ background: '#e0e7ff', color: '#3730a3' }}>
                      {t.fields?.length || 0} fields
                    </span>
                  </td>
                  <td>{new Date(t.createdAt).toLocaleDateString()}</td>
                  <td>
                    {/* The "Use" button goes to the letter drafting page (which we will build next) */}
                    <button 
                      className="btn-primary" 
                      style={{ marginRight: '8px', padding: '6px 12px', fontSize: '12px' }}
                      onClick={() => navigate(`/letters/write/${t._id}`)}
                    >
                      Use Template
                    </button>
                    {/* The Edit button goes back to the builder with existing data */}
                    <button 
                      className="btn-secondary" 
                      style={{ marginRight: '8px', padding: '6px 12px', fontSize: '12px' }}
                      onClick={() => navigate(`/templates/edit/${t._id}`)}
                    >
                      Edit
                    </button>
                    <button 
                      className="btn-danger" 
                      style={{ padding: '6px 12px', fontSize: '12px' }}
                      onClick={() => handleDelete(t._id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}