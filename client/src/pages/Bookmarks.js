import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiBookmark, FiUpload } from 'react-icons/fi';
import { getBookmarks } from '../utils/api';
import ReportCard from '../components/reports/ReportCard';
import toast from 'react-hot-toast';
import './Bookmarks.css';

const Bookmarks = () => {
  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getBookmarks()
      .then(r => setBookmarks(r.data.bookmarks))
      .catch(() => toast.error('Failed to load bookmarks'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="bookmarks-page">
      <div className="container">
        <div className="bookmarks-header">
          <div>
            <h1 className="page-title"><FiBookmark style={{ color: 'var(--primary)' }} /> Saved Reports</h1>
            <p className="page-subtitle">Reports you've bookmarked for quick access.</p>
          </div>
        </div>

        {loading ? (
          <div className="loading-spinner"><div className="spinner" /></div>
        ) : bookmarks.length === 0 ? (
          <div className="bookmarks-empty">
            <div className="empty-icon">🔖</div>
            <h2>No bookmarks yet</h2>
            <p>Save reports you find interesting to read them later.</p>
            <div className="empty-actions">
              <Link to="/search" className="btn btn-primary">Browse Reports</Link>
              <Link to="/upload" className="btn btn-secondary"><FiUpload /> Upload a Report</Link>
            </div>
          </div>
        ) : (
          <>
            <p className="bookmarks-count">{bookmarks.length} saved report{bookmarks.length !== 1 ? 's' : ''}</p>
            <div className="bookmarks-grid">
              {bookmarks.map(r => (
                <ReportCard key={r._id} report={r} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Bookmarks;
