import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FiSearch, FiFilter, FiX } from 'react-icons/fi';
import { getReports, getCategories } from '../utils/api';
import ReportCard from '../components/reports/ReportCard';
import './SearchReports.css';

const DOMAINS = ['AI/ML', 'Web Development', 'Cybersecurity', 'Mobile', 'IoT', 'Blockchain', 'Cloud', 'Data Science', 'Other'];
const SORTS = [
  { value: 'recent', label: 'Most Recent' },
  { value: 'views', label: 'Most Viewed' },
  { value: 'downloads', label: 'Most Downloaded' }
];

const SearchReports = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState({});
  const [showFilter, setShowFilter] = useState(false);

  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    domain: searchParams.get('domain') || '',
    category: searchParams.get('category') || '',
    sort: searchParams.get('sort') || 'recent',
    page: 1
  });

  useEffect(() => {
    getCategories().then(r => setCategories(r.data.categories)).catch(() => {});
  }, []);

  const fetchReports = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.search) params.search = filters.search;
      if (filters.domain) params.domain = filters.domain;
      if (filters.category) params.category = filters.category;
      params.sort = filters.sort;
      params.page = filters.page;
      params.limit = 12;
      const { data } = await getReports(params);
      setReports(data.reports);
      setPagination(data.pagination);
    } catch {
      setReports([]);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { fetchReports(); }, [fetchReports]);

  const setFilter = (key, value) => setFilters(f => ({ ...f, [key]: value, page: 1 }));
  const clearFilters = () => setFilters({ search: '', domain: '', category: '', sort: 'recent', page: 1 });

  const activeFilters = [
    filters.domain && { key: 'domain', label: filters.domain },
    filters.category && { key: 'category', label: categories.find(c => c._id === filters.category)?.name }
  ].filter(Boolean);

  return (
    <div className="search-page">
      <div className="container">
        <div className="search-header">
          <h1 className="page-title">Search Reports</h1>
          <div className="search-bar">
            <div className="search-input-wrap" style={{ flex: 1 }}>
              <FiSearch className="search-icon" size={18} />
              <input
                value={filters.search}
                onChange={e => setFilter('search', e.target.value)}
                placeholder="Search by title, keyword, technology..."
                onKeyDown={e => e.key === 'Enter' && fetchReports()}
              />
            </div>
            <select value={filters.sort} onChange={e => setFilter('sort', e.target.value)} style={{ width: 'auto' }}>
              {SORTS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
            <button className="btn btn-secondary" onClick={() => setShowFilter(!showFilter)}>
              <FiFilter /> Filters
            </button>
          </div>

          {activeFilters.length > 0 && (
            <div className="active-filters">
              {activeFilters.map(f => (
                <span key={f.key} className="filter-tag">
                  {f.label}
                  <button onClick={() => setFilter(f.key, '')}><FiX size={12} /></button>
                </span>
              ))}
              <button className="btn btn-ghost btn-sm" onClick={clearFilters}>Clear all</button>
            </div>
          )}
        </div>

        <div className="search-layout">
          {/* Sidebar */}
          <aside className={`filter-sidebar ${showFilter ? 'open' : ''}`}>
            <div className="filter-header">
              <h3>Filters</h3>
              <button className="btn btn-ghost btn-sm" onClick={() => setShowFilter(false)}><FiX /></button>
            </div>
            <div className="filter-section">
              <h4>Domain</h4>
              {DOMAINS.map(d => (
                <label key={d} className="filter-option">
                  <input type="radio" name="domain" checked={filters.domain === d} onChange={() => setFilter('domain', d === filters.domain ? '' : d)} />
                  {d}
                </label>
              ))}
            </div>
            <div className="filter-section">
              <h4>Category</h4>
              {categories.map(c => (
                <label key={c._id} className="filter-option">
                  <input type="radio" name="category" checked={filters.category === c._id} onChange={() => setFilter('category', c._id === filters.category ? '' : c._id)} />
                  {c.icon} {c.name}
                </label>
              ))}
            </div>
            <button className="btn btn-ghost btn-sm" onClick={clearFilters} style={{ width: '100%' }}>Clear Filters</button>
          </aside>

          {/* Results */}
          <div className="search-results">
            {loading ? (
              <div className="loading-spinner"><div className="spinner" /></div>
            ) : reports.length === 0 ? (
              <div className="empty-state">
                <h3>No reports found</h3>
                <p>Try adjusting your search or filters</p>
              </div>
            ) : (
              <>
                <p className="results-count">{pagination.total} reports found</p>
                <div className="reports-grid">
                  {reports.map(r => <ReportCard key={r._id} report={r} />)}
                </div>
                {pagination.pages > 1 && (
                  <div className="pagination">
                    {Array.from({ length: pagination.pages }, (_, i) => i + 1).map(p => (
                      <button key={p} className={`page-btn ${p === pagination.page ? 'active' : ''}`}
                        onClick={() => setFilters(f => ({ ...f, page: p }))}>
                        {p}
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SearchReports;
