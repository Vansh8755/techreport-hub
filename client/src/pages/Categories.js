import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiGrid } from 'react-icons/fi';
import { getCategories } from '../utils/api';
import './Categories.css';

const DOMAIN_INFO = [
  { name: 'AI/ML', icon: '🤖', desc: 'Artificial Intelligence and Machine Learning projects', color: '#a78bfa' },
  { name: 'Web Development', icon: '🌐', desc: 'Frontend, backend, and full-stack web applications', color: '#38d9a9' },
  { name: 'Cybersecurity', icon: '🔐', desc: 'Security research, penetration testing, and encryption', color: '#f7576c' },
  { name: 'Mobile', icon: '📱', desc: 'iOS, Android, and cross-platform mobile apps', color: '#fb923c' },
  { name: 'IoT', icon: '📡', desc: 'Internet of Things and embedded systems', color: '#60a5fa' },
  { name: 'Blockchain', icon: '⛓️', desc: 'Blockchain, Web3, and smart contracts', color: '#fbbf24' },
  { name: 'Cloud', icon: '☁️', desc: 'Cloud computing, DevOps, and infrastructure', color: '#34d399' },
  { name: 'Data Science', icon: '📊', desc: 'Data analysis, visualization, and statistics', color: '#e879f9' },
  { name: 'Other', icon: '💡', desc: 'Miscellaneous and interdisciplinary projects', color: '#94a3b8' },
];

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getCategories()
      .then(r => setCategories(r.data.categories))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="categories-page">
      <div className="container">
        {/* Header */}
        <div className="categories-hero">
          <div className="cat-hero-badge"><FiGrid /> Browse Categories</div>
          <h1 className="page-title">Explore by Category & Domain</h1>
          <p className="page-subtitle">Find technical reports organized by project type and research domain.</p>
        </div>

        {/* Custom Categories */}
        {!loading && categories.length > 0 && (
          <section className="cat-section">
            <h2 className="cat-section-title">Project Categories</h2>
            <div className="cat-big-grid">
              {categories.map(cat => (
                <Link
                  key={cat._id}
                  to={`/search?category=${cat._id}`}
                  className="cat-big-card"
                  style={{ '--cat-color': cat.color || '#7c6af7' }}
                >
                  <div className="cat-big-icon">{cat.icon}</div>
                  <div className="cat-big-body">
                    <h3>{cat.name}</h3>
                    <p>{cat.description || 'Browse reports in this category'}</p>
                    <span className="cat-big-count">{cat.reportCount} reports</span>
                  </div>
                  <FiArrowRight className="cat-arrow" />
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Domain sections */}
        <section className="cat-section">
          <h2 className="cat-section-title">Browse by Domain</h2>
          <div className="domain-grid">
            {DOMAIN_INFO.map(d => (
              <Link
                key={d.name}
                to={`/search?domain=${encodeURIComponent(d.name)}`}
                className="domain-card"
                style={{ '--domain-color': d.color }}
              >
                <div className="domain-icon-wrap">
                  <span className="domain-icon">{d.icon}</span>
                </div>
                <div className="domain-body">
                  <h3>{d.name}</h3>
                  <p>{d.desc}</p>
                </div>
                <div className="domain-glow" />
              </Link>
            ))}
          </div>
        </section>

        {/* CTA */}
        <div className="cat-cta">
          <h3>Can't find what you're looking for?</h3>
          <p>Use our powerful search to find reports by keyword, technology, or author.</p>
          <Link to="/search" className="btn btn-primary">
            <FiGrid /> Search All Reports
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Categories;
