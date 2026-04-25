import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiSearch, FiArrowRight, FiTrendingUp, FiUpload, FiGrid } from 'react-icons/fi';
import { getReports, getTrending, getCategories } from '../utils/api';
import ReportCard from '../components/reports/ReportCard';
import './Home.css';

const Home = () => {
  const [query, setQuery] = useState('');
  const [trending, setTrending] = useState([]);
  const [recent, setRecent] = useState([]);
  const [categories, setCategories] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    getTrending().then(r => setTrending(r.data.reports)).catch(() => {});
    getReports({ limit: 6, sort: 'recent' }).then(r => setRecent(r.data.reports)).catch(() => {});
    getCategories().then(r => setCategories(r.data.categories.slice(0, 8))).catch(() => {});
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (query.trim()) navigate(`/search?search=${encodeURIComponent(query)}`);
  };

  return (
    <div className="home">
      {/* Hero */}
      <section className="hero">
        <div className="hero-bg">
          <div className="hero-orb orb1" />
          <div className="hero-orb orb2" />
          <div className="hero-grid" />
        </div>
        <div className="container hero-content">
          <div className="hero-badge"><span>◈</span> Open Technical Repository</div>
          <h1 className="hero-title">
            Find & Share<br />
            <span className="hero-title-accent">Technical Reports</span>
          </h1>
          <p className="hero-subtitle">
            A curated repository of student and researcher project reports across
            AI, Web Development, Cybersecurity, and more.
          </p>
          <form className="hero-search" onSubmit={handleSearch}>
            <div className="search-input-wrap">
              <FiSearch size={18} className="search-icon" />
              <input
                type="text"
                placeholder="Search by title, technology, keyword..."
                value={query}
                onChange={e => setQuery(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-primary btn-lg">
              Search <FiArrowRight />
            </button>
          </form>
          <div className="hero-actions">
            <Link to="/search" className="btn btn-secondary"><FiGrid /> Browse All</Link>
            <Link to="/upload" className="btn btn-secondary"><FiUpload /> Upload Report</Link>
          </div>
        </div>
      </section>

      {/* Stats bar */}
      <section className="stats-bar">
        <div className="container stats-inner">
          {[
            { label: 'Reports', val: '500+' },
            { label: 'Categories', val: '12+' },
            { label: 'Domains', val: '8+' },
            { label: 'Downloads', val: '10K+' }
          ].map(s => (
            <div key={s.label} className="stat-item">
              <span className="stat-val mono">{s.val}</span>
              <span className="stat-label">{s.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      {categories.length > 0 && (
        <section className="home-section">
          <div className="container">
            <div className="section-header">
              <h2><FiGrid /> Browse by Category</h2>
              <Link to="/categories" className="btn btn-ghost btn-sm">View all <FiArrowRight /></Link>
            </div>
            <div className="categories-grid">
              {categories.map(cat => (
                <Link key={cat._id} to={`/search?category=${cat._id}`} className="cat-card">
                  <span className="cat-icon">{cat.icon}</span>
                  <span className="cat-name">{cat.name}</span>
                  <span className="cat-count">{cat.reportCount} reports</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Trending */}
      {trending.length > 0 && (
        <section className="home-section">
          <div className="container">
            <div className="section-header">
              <h2><FiTrendingUp /> Trending Reports</h2>
              <Link to="/search?sort=views" className="btn btn-ghost btn-sm">See more <FiArrowRight /></Link>
            </div>
            <div className="reports-grid">
              {trending.map(r => <ReportCard key={r._id} report={r} />)}
            </div>
          </div>
        </section>
      )}

      {/* Recent */}
      {recent.length > 0 && (
        <section className="home-section">
          <div className="container">
            <div className="section-header">
              <h2>Recently Uploaded</h2>
              <Link to="/search?sort=recent" className="btn btn-ghost btn-sm">See more <FiArrowRight /></Link>
            </div>
            <div className="reports-grid">
              {recent.map(r => <ReportCard key={r._id} report={r} />)}
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-card">
            <h2>Have a project to share?</h2>
            <p>Upload your technical project report and help others learn from your work.</p>
            <Link to="/upload" className="btn btn-primary btn-lg">
              <FiUpload /> Upload Your Report
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
