import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FiSave, FiArrowLeft } from 'react-icons/fi';
import { getReport, updateReport, getCategories } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import './UploadReport.css';

const DOMAINS = ['AI/ML', 'Web Development', 'Cybersecurity', 'Mobile', 'IoT', 'Blockchain', 'Cloud', 'Data Science', 'Other'];

const EditReport = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.all([getReport(id), getCategories()])
      .then(([rRes, cRes]) => {
        const r = rRes.data.report;
        // Authorization check
        if (r.uploadedBy._id !== user?.id && user?.role !== 'admin') {
          toast.error('Not authorized');
          navigate('/dashboard');
          return;
        }
        setForm({
          title: r.title,
          abstract: r.abstract,
          author: r.author,
          technologies: r.technologies?.join(', ') || '',
          domain: r.domain,
          category: r.category?._id || '',
          keywords: r.keywords?.join(', ') || '',
          year: r.year,
          githubLink: r.githubLink || '',
          demoLink: r.demoLink || '',
        });
        setCategories(cRes.data.categories);
      })
      .catch(() => toast.error('Failed to load report'))
      .finally(() => setLoading(false));
  }, [id, user, navigate]);

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateReport(id, form);
      toast.success('Report updated!');
      navigate(`/report/${id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  if (loading || !form) return <div className="loading-spinner"><div className="spinner" /></div>;

  return (
    <div className="upload-page">
      <div className="container">
        <button onClick={() => navigate(-1)} className="btn btn-ghost btn-sm" style={{ marginBottom: 16 }}>
          <FiArrowLeft /> Back
        </button>
        <div className="page-title">Edit Report</div>
        <p className="page-subtitle">Update your report details. It will go back to pending review.</p>

        <form onSubmit={handleSubmit} className="upload-form">
          <div className="upload-grid">
            <div className="form-group" style={{ gridColumn: '1/-1' }}>
              <label>Project Title *</label>
              <input name="title" value={form.title} onChange={handleChange} required />
            </div>
            <div className="form-group" style={{ gridColumn: '1/-1' }}>
              <label>Abstract / Description *</label>
              <textarea name="abstract" value={form.abstract} onChange={handleChange} rows={6} required />
            </div>
            <div className="form-group">
              <label>Author(s) *</label>
              <input name="author" value={form.author} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label>Year *</label>
              <input type="number" name="year" value={form.year} onChange={handleChange} min={2000} max={2030} required />
            </div>
            <div className="form-group">
              <label>Domain *</label>
              <select name="domain" value={form.domain} onChange={handleChange} required>
                <option value="">Select domain</option>
                {DOMAINS.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Category *</label>
              <select name="category" value={form.category} onChange={handleChange} required>
                <option value="">Select category</option>
                {categories.map(c => <option key={c._id} value={c._id}>{c.icon} {c.name}</option>)}
              </select>
            </div>
            <div className="form-group" style={{ gridColumn: '1/-1' }}>
              <label>Technologies Used</label>
              <input name="technologies" value={form.technologies} onChange={handleChange}
                placeholder="React, Node.js, Python (comma-separated)" />
            </div>
            <div className="form-group" style={{ gridColumn: '1/-1' }}>
              <label>Keywords / Tags</label>
              <input name="keywords" value={form.keywords} onChange={handleChange}
                placeholder="machine learning, neural network (comma-separated)" />
            </div>
            <div className="form-group">
              <label>GitHub Link (optional)</label>
              <input type="url" name="githubLink" value={form.githubLink} onChange={handleChange} placeholder="https://github.com/..." />
            </div>
            <div className="form-group">
              <label>Demo Link (optional)</label>
              <input type="url" name="demoLink" value={form.demoLink} onChange={handleChange} placeholder="https://..." />
            </div>
          </div>
          <div className="upload-actions">
            <button type="submit" className="btn btn-primary btn-lg" disabled={saving}>
              {saving ? 'Saving...' : <><FiSave /> Save Changes</>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditReport;
