import React from 'react';
import { Link } from 'react-router-dom';
import { FiEye, FiDownload, FiStar, FiCalendar } from 'react-icons/fi';
import './ReportCard.css';

const domainColors = {
  'AI/ML': '#a78bfa',
  'Web Development': '#38d9a9',
  'Cybersecurity': '#f7576c',
  'Mobile': '#fb923c',
  'IoT': '#60a5fa',
  'Blockchain': '#fbbf24',
  'Cloud': '#34d399',
  'Data Science': '#e879f9',
  'Other': '#94a3b8'
};

const ReportCard = ({ report }) => {
  const color = domainColors[report.domain] || '#7c6af7';
  return (
    <Link to={`/report/${report._id}`} className="report-card">
      <div className="report-card-accent" style={{ background: color }} />
      <div className="report-card-body">
        <div className="report-card-meta">
          <span className="badge badge-primary" style={{ color }}>
            {report.domain}
          </span>
          {report.category && (
            <span className="tag">{report.category.icon} {report.category.name}</span>
          )}
        </div>
        <h3 className="report-card-title">{report.title}</h3>
        <p className="report-card-author">by {report.author}</p>
        {report.technologies?.length > 0 && (
          <div className="report-card-tags">
            {report.technologies.slice(0, 3).map(t => (
              <span key={t} className="tag">{t}</span>
            ))}
            {report.technologies.length > 3 && (
              <span className="tag">+{report.technologies.length - 3}</span>
            )}
          </div>
        )}
        <div className="report-card-stats">
          <span><FiEye size={13} /> {report.views}</span>
          <span><FiDownload size={13} /> {report.downloads}</span>
          {report.averageRating > 0 && <span><FiStar size={13} /> {report.averageRating}</span>}
          <span><FiCalendar size={13} /> {report.year}</span>
        </div>
      </div>
    </Link>
  );
};

export default ReportCard;
