import React from 'react';
import { Link } from 'react-router-dom';
import './Footer.css';

const Footer = () => (
  <footer className="footer">
    <div className="container footer-inner">
      <div className="footer-brand">
        <span className="logo-icon">◈</span>
        <span style={{ fontFamily: 'var(--mono)', fontWeight: 700 }}>
          TechReport<span style={{ color: 'var(--primary)' }}>Hub</span>
        </span>
        <p>A repository for technical project reports by students and researchers.</p>
      </div>
      <div className="footer-links">
        <div>
          <h4>Navigate</h4>
          <Link to="/">Home</Link>
          <Link to="/search">Search</Link>
          <Link to="/categories">Categories</Link>
          <Link to="/upload">Upload</Link>
        </div>
        <div>
          <h4>Account</h4>
          <Link to="/login">Login</Link>
          <Link to="/register">Register</Link>
          <Link to="/dashboard">Dashboard</Link>
          <Link to="/bookmarks">Bookmarks</Link>
        </div>
      </div>
    </div>
    <div className="footer-bottom">
      <p>© {new Date().getFullYear()} TechReport Hub. Built with Node.js + React + MongoDB.</p>
    </div>
  </footer>
);

export default Footer;
