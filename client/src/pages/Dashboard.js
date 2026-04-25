import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiEdit2, FiTrash2, FiEye, FiDownload, FiUpload, FiUser } from 'react-icons/fi';
import { getMyReports, deleteReport, getMe } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import './Dashboard.css';

const statusColor = { approved: 'badge-green', pending: 'badge-primary', rejected: 'badge-accent' };

const Dashboard = () => {
  const { user } = useAuth();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMyReports()
      .then(r => setReports(r.data.reports))
      .catch(() => toast.error('Failed to load reports'))
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this report?')) return;
    try {
      await deleteReport(id);
      setReports(prev => prev.filter(r => r._id !== id));
      toast.success('Report deleted');
    } catch {
      toast.error('Delete failed');
    }
  };

  const stats = {
    total: reports.length,
    approved: reports.filter(r => r.status === 'approved').length,
    views: reports.reduce((a, r) => a + r.views, 0),
    downloads: reports.reduce((a, r) => a + r.downloads, 0)
  };

  return (
    <div className="dashboard-page">
      <div className="container">
        <div className="dash-header">
          <div>
            <h1 className="page-title">My Dashboard</h1>
            <p className="page-subtitle">Manage your uploaded reports</p>
          </div>
          <Link to="/upload" className="btn btn-primary"><FiUpload /> Upload Report</Link>
        </div>

        {/* Profile */}
        <div className="profile-card card">
          <div className="profile-info">
            <div className="avatar">{user?.name?.[0]?.toUpperCase()}</div>
            <div>
              <h2>{user?.name}</h2>
              <p>{user?.email}</p>
              <span className="badge badge-primary">{user?.role}</span>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="dash-stats">
          {[
            { icon: <FiUpload />, label: 'Total Reports', val: stats.total },
            { icon: <FiUser />, label: 'Approved', val: stats.approved },
            { icon: <FiEye />, label: 'Total Views', val: stats.views },
            { icon: <FiDownload />, label: 'Downloads', val: stats.downloads }
          ].map(s => (
            <div key={s.label} className="dash-stat-card card">
              <span className="dash-stat-icon">{s.icon}</span>
              <span className="dash-stat-val mono">{s.val}</span>
              <span className="dash-stat-label">{s.label}</span>
            </div>
          ))}
        </div>

        {/* Reports Table */}
        <div className="dash-section">
          <h2>My Reports</h2>
          {loading ? (
            <div className="loading-spinner"><div className="spinner" /></div>
          ) : reports.length === 0 ? (
            <div className="empty-state">
              <h3>No reports yet</h3>
              <p>Upload your first report to get started</p>
              <Link to="/upload" className="btn btn-primary" style={{ marginTop: 16 }}><FiUpload /> Upload</Link>
            </div>
          ) : (
            <div className="reports-table">
              {reports.map(r => (
                <div key={r._id} className="report-row">
                  <div className="report-row-info">
                    <div className="report-row-meta">
                      <span className={`badge ${statusColor[r.status] || 'badge-gray'}`}>{r.status}</span>
                      {r.category && <span className="badge badge-gray">{r.category.icon} {r.category.name}</span>}
                    </div>
                    <Link to={`/report/${r._id}`} className="report-row-title">{r.title}</Link>
                    <div className="report-row-stats">
                      <span><FiEye size={13} /> {r.views}</span>
                      <span><FiDownload size={13} /> {r.downloads}</span>
                      <span>{new Date(r.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <div className="report-row-actions">
                    <Link to={`/report/${r._id}/edit`} className="btn btn-secondary btn-sm"><FiEdit2 /></Link>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(r._id)}><FiTrash2 /></button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
