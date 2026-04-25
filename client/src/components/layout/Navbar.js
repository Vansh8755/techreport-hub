import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { FiUpload, FiSearch, FiUser, FiLogOut, FiBookmark, FiGrid, FiMenu, FiX, FiShield } from 'react-icons/fi';
import toast from 'react-hot-toast';
import './Navbar.css';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    toast.success('Logged out');
    navigate('/');
    setMenuOpen(false);
  };

  const isActive = (path) => location.pathname === path ? 'active' : '';

  return (
    <nav className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="navbar-logo">
          <span className="logo-icon">◈</span>
          <span>TechReport<span className="logo-accent">Hub</span></span>
        </Link>

        <div className={`navbar-links ${menuOpen ? 'open' : ''}`}>
          <Link to="/search" className={`nav-link ${isActive('/search')}`} onClick={() => setMenuOpen(false)}>
            <FiSearch size={15} /> Search
          </Link>
          <Link to="/categories" className={`nav-link ${isActive('/categories')}`} onClick={() => setMenuOpen(false)}>
            <FiGrid size={15} /> Categories
          </Link>
          {user && (
            <>
              <Link to="/upload" className={`nav-link ${isActive('/upload')}`} onClick={() => setMenuOpen(false)}>
                <FiUpload size={15} /> Upload
              </Link>
              <Link to="/bookmarks" className={`nav-link ${isActive('/bookmarks')}`} onClick={() => setMenuOpen(false)}>
                <FiBookmark size={15} /> Saved
              </Link>
              <Link to="/dashboard" className={`nav-link ${isActive('/dashboard')}`} onClick={() => setMenuOpen(false)}>
                <FiUser size={15} /> Dashboard
              </Link>
              {user.role === 'admin' && (
                <Link to="/admin" className={`nav-link admin-link ${isActive('/admin')}`} onClick={() => setMenuOpen(false)}>
                  <FiShield size={15} /> Admin
                </Link>
              )}
              <button className="btn btn-ghost btn-sm" onClick={handleLogout}>
                <FiLogOut size={15} /> Logout
              </button>
            </>
          )}
          {!user && (
            <>
              <Link to="/login" className="btn btn-ghost btn-sm" onClick={() => setMenuOpen(false)}>Login</Link>
              <Link to="/register" className="btn btn-primary btn-sm" onClick={() => setMenuOpen(false)}>Sign Up</Link>
            </>
          )}
        </div>

        <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? <FiX size={22} /> : <FiMenu size={22} />}
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
