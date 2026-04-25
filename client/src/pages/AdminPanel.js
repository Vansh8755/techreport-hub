import React, { useState, useEffect } from 'react';
import { FiUsers, FiFileText, FiEye, FiDownload, FiCheck, FiX, FiToggleLeft, FiToggleRight } from 'react-icons/fi';
import { getAdminDashboard, getAdminUsers, getAdminReports, toggleUserStatus, updateReportStatus } from '../utils/api';
import toast from 'react-hot-toast';
import './AdminPanel.css';

const AdminPanel = () => {
  const [tab, setTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reportFilter, setReportFilter] = useState('pending');

  useEffect(() => {
    getAdminDashboard()
      .then(({ data }) => { setStats(data.stats); })
      .catch(() => toast.error('Failed to load dashboard'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (tab === 'users') {
      getAdminUsers().then(r => setUsers(r.data.users)).catch(() => {});
    }
    if (tab === 'reports') {
      getAdminReports({ status: reportFilter }).then(r => setReports(r.data.reports)).catch(() => {});
    }
  }, [tab, reportFilter]);

  const handleToggleUser = async (id) => {
    try {
      const { data } = await toggleUserStatus(id);
      setUsers(prev => prev.map(u => u._id === id ? { ...u, isActive: data.isActive } : u));
      toast.success('User status updated');
    } catch { toast.error('Failed to update user'); }
  };

  const handleReportStatus = async (id, status) => {
    try {
      await updateReportStatus(id, status);
      setReports(prev => prev.filter(r => r._id !== id));
      toast.success(`Report ${status}`);
    } catch { toast.error('Failed to update report'); }
  };

  return (
    <div className="admin-page">
      <div className="container">
        <h1 className="page-title">Admin Panel</h1>
        <p className="page-subtitle">Manage users, reports, and platform analytics</p>

        {/* Tabs */}
        <div className="admin-tabs">
          {['overview', 'reports', 'users'].map(t => (
            <button key={t} className={`tab-btn ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>

        {/* Overview */}
        {tab === 'overview' && (
          <div className="admin-overview">
            {loading ? (
              <div className="loading-spinner"><div className="spinner" /></div>
            ) : stats && (
              <>
                <div className="admin-stats">
                  {[
                    { icon: <FiUsers />, label: 'Total Users', val: stats.totalUsers, color: '#7c6af7' },
                    { icon: <FiFileText />, label: 'Total Reports', val: stats.totalReports, color: '#38d9a9' },
                    { icon: <FiFileText />, label: 'Pending', val: stats.pendingReports, color: '#f7576c' },
                    { icon: <FiEye />, label: 'Total Views', val: stats.totalViews, color: '#60a5fa' },
                    { icon: <FiDownload />, label: 'Downloads', val: stats.totalDownloads, color: '#fbbf24' },
                    { icon: <FiCheck />, label: 'Approved', val: stats.approvedReports, color: '#34d399' }
                  ].map(s => (
                    <div key={s.label} className="admin-stat-card card">
                      <span style={{ color: s.color, fontSize: 24 }}>{s.icon}</span>
                      <span className="admin-stat-val mono">{s.val}</span>
                      <span className="admin-stat-label">{s.label}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        )}

        {/* Reports */}
        {tab === 'reports' && (
          <div>
            <div className="filter-tabs">
              {['pending', 'approved', 'rejected'].map(s => (
                <button key={s} className={`filter-tab ${reportFilter === s ? 'active' : ''}`}
                  onClick={() => setReportFilter(s)}>
                  {s}
                </button>
              ))}
            </div>
            <div className="admin-table">
              {reports.length === 0 ? (
                <div className="empty-state"><h3>No {reportFilter} reports</h3></div>
              ) : reports.map(r => (
                <div key={r._id} className="admin-report-row">
                  <div className="admin-report-info">
                    <h3>{r.title}</h3>
                    <p>by {r.author} · {r.domain} · {r.uploadedBy?.name}</p>
                    <p className="date">{new Date(r.createdAt).toLocaleDateString()}</p>
                  </div>
                  <div className="admin-actions">
                    {r.status !== 'approved' && (
                      <button className="btn btn-sm" style={{ background: '#34d399', color: 'white' }}
                        onClick={() => handleReportStatus(r._id, 'approved')}>
                        <FiCheck /> Approve
                      </button>
                    )}
                    {r.status !== 'rejected' && (
                      <button className="btn btn-danger btn-sm"
                        onClick={() => handleReportStatus(r._id, 'rejected')}>
                        <FiX /> Reject
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Users */}
        {tab === 'users' && (
          <div className="admin-table">
            {users.map(u => (
              <div key={u._id} className="admin-user-row">
                <div className="admin-user-avatar">{u.name?.[0]?.toUpperCase()}</div>
                <div className="admin-user-info">
                  <h3>{u.name} <span className={`badge ${u.role === 'admin' ? 'badge-primary' : 'badge-gray'}`}>{u.role}</span></h3>
                  <p>{u.email}</p>
                  <p className="date">Joined {new Date(u.createdAt).toLocaleDateString()}</p>
                </div>
                <button className="btn btn-secondary btn-sm" onClick={() => handleToggleUser(u._id)}>
                  {u.isActive ? <><FiToggleRight style={{ color: '#34d399' }} /> Active</> : <><FiToggleLeft style={{ color: '#f7576c' }} /> Inactive</>}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminPanel;
