import { useState } from 'react';
import { Link, Outlet, useNavigate, useLocation } from 'react-router-dom';

export default function Layout() {
  const navigate = useNavigate();
  const location = useLocation();
  const [openMenu, setOpenMenu] = useState('users'); // Default open menu

  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const permissions = user.permissions || [];

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login', { replace: true });
  };
  const canSeeUserManagement = 
      permissions.includes('user.read') || 
      permissions.includes('role.manage');

  const toggleMenu = (menu) => {
    setOpenMenu(openMenu === menu ? null : menu);
  };

  // Check if the current URL starts with /users (for highlighting the parent menu)
  const isUserMenuActive = location.pathname.startsWith('/users') || location.pathname.startsWith('/roles') || location.pathname.startsWith('/permissions');

  return (
    <div className="app-layout">
      <header className="topbar">
        <div className="topbar-logo"><span>📁</span> Archive System</div>
        <div className="topbar-user">
          <span>{user.email}</span>
          <button onClick={handleLogout} className="btn-logout">Logout</button>
        </div>
      </header>

      <div className="main-body">
        <aside className="sidebar">
          <nav className="sidebar-nav">
            <Link to="/dashboard" className={`nav-item ${location.pathname === '/dashboard' ? 'active' : ''}`}>
              <span className="nav-icon">📊</span> Dashboard
            </Link>

            {/* USER MANAGEMENT DROPDOWN */}
               {canSeeUserManagement && (
                <div className="nav-group">
                  <div className="nav-group-title" onClick={() => toggleMenu('users')}>
                    <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                      <span className="nav-icon">👥</span> User Management
                    </div>
                    <span>{openMenu === 'users' ? '▲' : '▼'}</span>
                  </div>

                  {openMenu === 'users' && (
                    <div className="nav-submenu">
                      {/* Only show "Users" if they have user.read */}
                      {permissions.includes('user.read') && (
                        <Link to="/users" className="nav-item">Users</Link>
                      )}
                      {/* Only show "Roles" and "Permissions" if they have role.manage */}
                      {permissions.includes('role.manage') && (
                        <>
                          <Link to="/roles" className="nav-item">Roles</Link>
                          <Link to="/permissions" className="nav-item">Permissions</Link>
                        </>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* OFFICE MANAGEMENT DROPDOWN */}
               {canSeeUserManagement && (
                <div className="nav-group">
                  <div className="nav-group-title" onClick={() => toggleMenu('offices')}>
                    <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                      <span className="nav-icon">👥</span> Office Management
                    </div>
                    <span>{openMenu === 'offices' ? '▲' : '▼'}</span>
                  </div>
                  {openMenu === 'offices' && (
                    <div className="nav-submenu">
                      {/* Only show "Users" if they have user.read */}
                      {permissions.includes('user.read') && (
                        <Link to="/offices" className="nav-item">Offices</Link>
                      )}
                    </div>
                  )}
                </div>
              )}
              
              {permissions.includes('template.manage') && (
                <div className="nav-group">
                  <div className="nav-group-title"><span className="nav-icon">📝</span> Letter Management</div>
                  <div className="nav-submenu">
                    <Link to="/templates" className="nav-item">All Templates</Link>
                    <Link to="/templates/new" className="nav-item">Build Template</Link>
                    <Link to="/letters" className="nav-item">Sent Letters / Inbox</Link> {/* NEW */}
                  </div>
                </div>
              )}
          </nav>
        </aside>
        <main className="content-area">
          <Outlet />
        </main>
      </div>
    </div>
  );
}