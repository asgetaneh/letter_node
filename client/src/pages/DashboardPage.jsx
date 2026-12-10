// client/src/pages/DashboardPage.jsx
export default function DashboardPage() {
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  return (
    <div>
      <div className="page-header">
        <h1>Dashboard Overview</h1>
        <p>Welcome back to the Letter & Archive Management System.</p>
      </div>

      <div className="card-grid">
        <div className="card">
          <h3>Total Letters</h3>
          <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#1e40af', marginTop: '10px' }}>1,245</p>
          <p style={{ color: '#64748b', fontSize: '14px', marginTop: '5px' }}>+12% from last month</p>
        </div>

        <div className="card">
          <h3>Active Users</h3>
          <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#059669', marginTop: '10px' }}>{user.email ? '14' : '0'}</p>
          <p style={{ color: '#64748b', fontSize: '14px', marginTop: '5px' }}>System administrators and staff</p>
        </div>

        <div className="card">
          <h3>Storage Used</h3>
          <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#d97706', marginTop: '10px' }}>45 GB</p>
          <p style={{ color: '#64748b', fontSize: '14px', marginTop: '5px' }}>of 100 GB limit</p>
        </div>
      </div>
    </div>
  );
}