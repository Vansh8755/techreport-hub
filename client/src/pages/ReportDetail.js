import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { FiDownload, FiEye, FiStar, FiGithub, FiExternalLink, FiBookmark, FiArrowLeft } from 'react-icons/fi';
import { getReport, incrementViews, incrementDownloads, toggleBookmark, addRating } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import ReportCard from '../components/reports/ReportCard';
import toast from 'react-hot-toast';
import './ReportDetail.css';

const ReportDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [report, setReport] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bookmarked, setBookmarked] = useState(false);
  const [rating, setRating] = useState(0);
  const [review, setReview] = useState('');
  const [submittingRating, setSubmittingRating] = useState(false);

  useEffect(() => {
    setLoading(true);
    getReport(id)
      .then(({ data }) => {
        setReport(data.report);
        setRelated(data.related);
        incrementViews(id).catch(() => {});
        if (user) {
          setBookmarked(user.bookmarks?.includes(id));
        }
      })
      .catch(() => toast.error('Report not found'))
      .finally(() => setLoading(false));
  }, [id, user]);

  const handleDownload = async () => {
    try {
      const { data } = await incrementDownloads(id);
      window.open(data.fileUrl, '_blank');
      setReport(r => ({ ...r, downloads: data.downloads }));
    } catch {
      toast.error('Download failed');
    }
  };

  const handleBookmark = async () => {
    if (!user) { toast.error('Login to bookmark'); return; }
    try {
      const { data } = await toggleBookmark(id);
      setBookmarked(data.bookmarked);
      toast.success(data.bookmarked ? 'Bookmarked!' : 'Removed from bookmarks');
    } catch {
      toast.error('Failed to bookmark');
    }
  };

  const handleRating = async (e) => {
    e.preventDefault();
    if (!rating) { toast.error('Please select a rating'); return; }
    setSubmittingRating(true);
    try {
      const { data } = await addRating(id, { rating, review });
      setReport(r => ({ ...r, averageRating: data.averageRating }));
      toast.success('Rating submitted!');
    } catch {
      toast.error('Failed to submit rating');
    } finally {
      setSubmittingRating(false);
    }
  };

  if (loading) return <div className="loading-spinner"><div className="spinner" /></div>;
  if (!report) return <div className="container"><div className="empty-state"><h3>Report not found</h3></div></div>;

  return (
    <div className="report-detail-page">
      <div className="container">
        <Link to="/search" className="back-link"><FiArrowLeft /> Back to Search</Link>

        <div className="report-layout">
          <div className="report-main">
            {/* Header */}
            <div className="report-header">
              <div className="report-badges">
                <span className="badge badge-primary">{report.domain}</span>
                {report.category && <span className="badge badge-gray">{report.category.icon} {report.category.name}</span>}
                <span className={`badge ${report.status === 'approved' ? 'badge-green' : 'badge-accent'}`}>
                  {report.status}
                </span>
              </div>
              <h1 className="report-title">{report.title}</h1>
              <div className="report-meta-row">
                <span>by <strong>{report.author}</strong></span>
                <span>{report.year}</span>
                {report.uploadedBy && <span>Uploaded by {report.uploadedBy.name}</span>}
              </div>
              <div className="report-stats">
                <span><FiEye /> {report.views} views</span>
                <span><FiDownload /> {report.downloads} downloads</span>
                {report.averageRating > 0 && <span><FiStar /> {report.averageRating}</span>}
              </div>
              <div className="report-actions">
                <button className="btn btn-primary btn-lg" onClick={handleDownload}>
                  <FiDownload /> Download Report
                </button>
                <button className={`btn ${bookmarked ? 'btn-primary' : 'btn-secondary'}`} onClick={handleBookmark}>
                  <FiBookmark /> {bookmarked ? 'Saved' : 'Save'}
                </button>
                {report.githubLink && (
                  <a href={report.githubLink} target="_blank" rel="noreferrer" className="btn btn-secondary">
                    <FiGithub /> GitHub
                  </a>
                )}
                {report.demoLink && (
                  <a href={report.demoLink} target="_blank" rel="noreferrer" className="btn btn-secondary">
                    <FiExternalLink /> Demo
                  </a>
                )}
              </div>
            </div>

            {/* Abstract */}
            <div className="report-section">
              <h2>Abstract</h2>
              <p className="abstract-text">{report.abstract}</p>
            </div>

            {/* Technologies */}
            {report.technologies?.length > 0 && (
              <div className="report-section">
                <h2>Technologies Used</h2>
                <div className="tags-list">
                  {report.technologies.map(t => <span key={t} className="tag tech-tag">{t}</span>)}
                </div>
              </div>
            )}

            {/* Keywords */}
            {report.keywords?.length > 0 && (
              <div className="report-section">
                <h2>Keywords</h2>
                <div className="tags-list">
                  {report.keywords.map(k => <span key={k} className="tag">{k}</span>)}
                </div>
              </div>
            )}

            {/* Rating Form */}
            {user && (
              <div className="report-section">
                <h2>Rate this Report</h2>
                <form onSubmit={handleRating} className="rating-form">
                  <div className="stars">
                    {[1,2,3,4,5].map(s => (
                      <button key={s} type="button"
                        className={`star-btn ${s <= rating ? 'active' : ''}`}
                        onClick={() => setRating(s)}>★</button>
                    ))}
                  </div>
                  <textarea value={review} onChange={e => setReview(e.target.value)}
                    placeholder="Write a short review (optional)" rows={3} />
                  <button type="submit" className="btn btn-primary" disabled={submittingRating}>
                    Submit Rating
                  </button>
                </form>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <aside className="report-sidebar">
            <div className="card">
              <h3>Report Details</h3>
              <dl className="detail-list">
                <dt>Domain</dt><dd>{report.domain}</dd>
                <dt>Category</dt><dd>{report.category?.name}</dd>
                <dt>Year</dt><dd>{report.year}</dd>
                <dt>Views</dt><dd>{report.views}</dd>
                <dt>Downloads</dt><dd>{report.downloads}</dd>
                {report.averageRating > 0 && <><dt>Rating</dt><dd>⭐ {report.averageRating}/5</dd></>}
                <dt>Uploaded</dt><dd>{new Date(report.createdAt).toLocaleDateString()}</dd>
              </dl>
            </div>

            {/* Related */}
            {related.length > 0 && (
              <div className="related-section">
                <h3>Related Reports</h3>
                {related.map(r => (
                  <Link key={r._id} to={`/report/${r._id}`} className="related-card">
                    <span className="badge badge-primary" style={{ fontSize: 11 }}>{r.domain}</span>
                    <p>{r.title}</p>
                    <span className="related-stats"><FiEye size={12} /> {r.views} · <FiDownload size={12} /> {r.downloads}</span>
                  </Link>
                ))}
              </div>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
};

export default ReportDetail;
