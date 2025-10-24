import React, { useState } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { FaBars, FaTimes, FaUser, FaBell, FaSignOutAlt } from 'react-icons/fa';

import { useAuth } from '../../context/AuthContext';
import Sidebar from './Sidebar';
import './Layout.css';

const Layout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const location = useLocation();

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const handleLogout = () => {
    logout();
  };

  return (
    <div className="layout">
      {/* Header */}
      <header className="header">
        <div className="header-content">
          <button className="sidebar-toggle" onClick={toggleSidebar}>
            {sidebarOpen ? <FaTimes /> : <FaBars />}
          </button>
          
          <div className="header-title">
            <h1>Consulente del Lavoro SaaS</h1>
          </div>

          <div className="header-actions">
            <button className="notification-btn">
              <FaBell />
              <span className="notification-badge">3</span>
            </button>
            
            <div className="user-menu">
              <button className="user-menu-btn">
                <FaUser className="me-2" />
                {user?.firstName} {user?.lastName}
              </button>
              
              <div className="user-menu-dropdown">
                <Link to="/profile" className="dropdown-item">
                  Profilo
                </Link>
                <Link to="/settings" className="dropdown-item">
                  Impostazioni
                </Link>
                <div className="dropdown-divider"></div>
                <button onClick={handleLogout} className="dropdown-item text-danger">
                  <FaSignOutAlt className="me-2" />
                  Esci
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="layout-body">
        {/* Sidebar */}
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        {/* Main Content */}
        <main className="main-content">
          <div className="container-fluid">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;