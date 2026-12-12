import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';

export default function LettersListPage() {
  const [letters, setLetters] = useState([]);
  const navigate = useNavigate();

  // Search State
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const fetchLetters = async () => {
    try {
      // Build query string based on search inputs
      const params = new URLSearchParams();
      if (searchTerm) {
        params.append('ref', searchTerm);
        params.append('title', searchTerm);
      }
      if (statusFilter) params.append('status', statusFilter);

      const res = await api.get(`/letters?${params.toString()}`);
      setLetters(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => { fetchLetters(); }, [statusFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchLetters();
  };

  return (
    <div>
      <div className="page-header">
        <h1>Letter Tracking & Archive</h1>
        <p>Search, track, and view the status of all organizational correspondence.</p>
      </div>

      {/* SEARCH BAR */}
      <div className="card" style={{ marginBottom: '20px', display: 'flex', gap: '15px', alignItems: 'flex-end' }}>
        <div className="form-group" style={{ margin: 0, flex: 1 }}>
          <label>Search by Ref No. or Title</label>
          <input value={searchTerm} onChange={e => setSearchTerm(e.target.value)} placeholder="e.g. REF-001 or Leave Request" />
        </div>
        <div className="form-group" style={{ margin: 0, width: '200px' }}>
          <label>Filter by Status</label>
          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
            <option value="">All Statuses</option>
            <option value="In Transit">In Transit</option>
            <option value="Processing">Processing</option>
            <option value="Completed">Completed</option>
          </select>
        </div>
        <button className="btn-primary" onClick={handleSearchSubmit} style={{ padding: '10px 24px' }}>
          Search
        </button>
      </div>

      {/* RESULTS TABLE */}
      <div className="data-table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Ref No.</th>
              <th>Document Title</th>
              <th>From Office</th>
              <th>Current Location</th>
              <th>Status</th>
              <th>Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {letters.map(l => (
              <tr key={l._id}>
                <td><strong>{l.referenceNo}</strong></td>
                <td>{l.title}</td>
                <td>{l.senderOffice?.name}</td>
                <td>
                  <span className="badge" style={{ background: '#fef08a', color: '#854d0e' }}>
                    🏢 {l.currentOffice?.name}
                  </span>
                </td>
                <td>
                  <span style={{ fontWeight: 'bold', color: l.status === 'Completed' ? '#059669' : '#d97706' }}>
                    {l.status}
                  </span>
                </td>
                <td>{new Date(l.letterDate).toLocaleDateString()}</td>
                <td>
                  <button className="btn-secondary" onClick={() => navigate(`/letters/view/${l._id}`)}>
                    View & Track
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