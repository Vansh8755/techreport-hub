import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiUploadCloud, FiX } from 'react-icons/fi';
import { uploadReport, getCategories } from '../utils/api';
import toast from 'react-hot-toast';
import './UploadReport.css';

const DOMAINS = ['AI/ML', 'Web Development', 'Cybersecurity', 'Mobile', 'IoT', 'Blockchain', 'Cloud', 'Data Science', 'Other'];

const UploadReport = () => {
  const [form, setForm] = useState({
    title: '', abstract: '', author: '', technologies: '', domain: '',
    category: '', keywords: '', year: new Date().getFullYear(),
    githubLink: '', demoLink: ''
  });
  const [file, setFile] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    getCategories().then(r => setCategories(r.data.categories)).catch(() => {});
  }, []);

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleFile = (f) => {
    if (!f) return;
    const allowed = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (!allowed.includes(f.type)) { toast.error('Only PDF or DOC/DOCX files allowed'); return; }
    if (f.size > 20 * 1024 * 1024) { toast.error('File must be under 20MB'); return; }
    setFile(f);
  };

  const handleDrop = (e) => {
    e.preventDefault(); setDragOver(false);
    handleFile(e.dataTransfer.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) { toast.error('Please upload a file'); return; }
    setLoading(true);
    try {
      const formData = new FormData();
      Object.entries(form).forEach(([k, v]) => formData.append(k, v));
      formData.append('file', file);
      const { data } = await uploadReport(formData);
      toast.success('Report uploaded! Pending admin approval.');
      navigate(`/report/${data.report._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="upload-page">
      <div className="container">
        <div className="page-title">Upload Report</div>
        <p className="page-subtitle">Share your technical project report with the community.</p>

        <form onSubmit={handleSubmit} className="upload-form">
          {/* File Drop */}
          <div
            className={`file-drop ${dragOver ? 'drag-over' : ''} ${file ? 'has-file' : ''}`}
            onDragOver={e => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
          >
            {file ? (
              <div className="file-selected">
                <span className="file-icon">📄</span>
                <span>{file.name}</span>
                <button type="button" onClick={() => setFile(null)} className="btn btn-ghost btn-sm"><FiX /></button>
              </div>
            ) : (
              <>
                <FiUploadCloud size={40} />
                <p>Drag & drop your PDF/DOC file here</p>
                <p className="hint">or</p>
                <label className="btn btn-secondary">
                  Browse File
                  <input type="file" accept=".pdf,.doc,.docx" hidden onChange={e => handleFile(e.target.files[0])} />
                </label>
                <p className="hint">Max 20MB — PDF, DOC, DOCX</p>
              </>
            )}
          </div>

          {/* Metadata */}
          <div className="upload-grid">
            <div className="form-group" style={{ gridColumn: '1/-1' }}>
              <label>Project Title *</label>
              <input name="title" value={form.title} onChange={handleChange} placeholder="e.g. Real-Time Face Recognition System" required />
            </div>
            <div className="form-group" style={{ gridColumn: '1/-1' }}>
              <label>Abstract / Description *</label>
              <textarea name="abstract" value={form.abstract} onChange={handleChange} rows={5}
                placeholder="Brief overview of the project..." required />
            </div>
            <div className="form-group">
              <label>Author(s) *</label>
              <input name="author" value={form.author} onChange={handleChange} placeholder="Your name(s)" required />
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
                placeholder="React, Node.js, MongoDB, Python (comma-separated)" />
            </div>
            <div className="form-group" style={{ gridColumn: '1/-1' }}>
              <label>Keywords / Tags</label>
              <input name="keywords" value={form.keywords} onChange={handleChange}
                placeholder="machine learning, image processing, neural network (comma-separated)" />
            </div>
            <div className="form-group">
              <label>GitHub Link (optional)</label>
              <input type="url" name="githubLink" value={form.githubLink} onChange={handleChange}
                placeholder="https://github.com/..." />
            </div>
            <div className="form-group">
              <label>Demo Link (optional)</label>
              <input type="url" name="demoLink" value={form.demoLink} onChange={handleChange}
                placeholder="https://..." />
            </div>
          </div>

          <div className="upload-actions">
            <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
              {loading ? 'Uploading...' : <><FiUploadCloud /> Upload Report</>}
            </button>
            <p className="hint">Reports are reviewed by admins before going live.</p>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UploadReport;
