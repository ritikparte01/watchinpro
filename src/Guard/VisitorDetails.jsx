import React from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import "./VisitorDetails.css";

const VisitorDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const visitors = useSelector((state) => state.visitors.list);
  
  // Find the specific visitor by ID
  const visitor = visitors.find((v) => v.id === id);

  if (!visitor) {
    return (
      <div className="visitor_details_container error_state">
        <div className="error_card">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#EF4444" strokeWidth="2">
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="12" y1="8" x2="12" y2="12"></line>
            <line x1="12" y1="16" x2="12.01" y2="16"></line>
          </svg>
          <h2>Visitor Not Found</h2>
          <p>The details you are looking for do not exist or have been removed.</p>
          <button className="back_button_primary" onClick={() => navigate(-1)}>
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="visitor_details_container">
      {/* Header */}
      <div className="details_header">
        <svg
          className="back_arrow"
          xmlns="http://www.w3.org/2000/svg"
          width="10"
          height="15"
          viewBox="0 0 10 15"
          fill="none"
          onClick={() => navigate(-1)}
          style={{ cursor: "pointer" }}
        >
          <path
            d="M4.05334 7L8.77334 2.28C9.02167 2.03018 9.16106 1.69225 9.16106 1.34C9.16106 0.98775 9.02167 0.649814 8.77334 0.399998C8.64939 0.275026 8.50192 0.175834 8.33944 0.108142C8.17696 0.0404506 8.00269 0.00559998 7.82667 0.00559998C7.65066 0.00559998 7.47638 0.0404506 7.3139 0.108142C7.15142 0.175834 7.00396 0.275026 6.88001 0.399998L1.22667 6.05333C1.1017 6.17728 1.00251 6.32475 0.934818 6.48723C0.867127 6.64971 0.832275 6.82398 0.832275 7C0.832275 7.17601 0.867127 7.35029 0.934818 7.51277C1.00251 7.67525 1.1017 7.82271 1.22667 7.94666L6.88001 13.6667C7.00459 13.7902 7.15235 13.888 7.3148 13.9544C7.47725 14.0207 7.6512 14.0543 7.82667 14.0533C8.00215 14.0543 8.1761 14.0207 8.33855 13.9544C8.501 13.888 8.64875 13.7902 8.77334 13.6667C9.02167 13.4168 9.16106 13.0789 9.16106 12.7267C9.16106 12.3744 9.02167 12.0365 8.77334 11.7867L4.05334 7Z"
            fill="#111827"
          />
        </svg>
        <span className="header_title">Visitor Details</span>
        <div style={{ width: '10px' }}></div> {/* Spacer for centering */}
      </div>

      <div className="details_content">
        {/* Profile Photo Section */}
        <div className="photo_section">
          {visitor.photo ? (
            <img src={visitor.photo} alt="Visitor" className="visitor_large_photo" />
          ) : (
            <div className="visitor_large_placeholder">
              <svg width="60" height="60" viewBox="0 0 24 24" fill="#3B82F6">
                <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
              </svg>
            </div>
          )}
          <h2 className="visitor_name">{visitor.name || "Unknown"}</h2>
          <span className="visitor_status">Verified</span>
        </div>

        {/* Details Card */}
        <div className="info_card">
          <div className="info_row border_bottom">
            <div className="info_label">Mobile Number</div>
            <div className="info_value">+91 {visitor.mobile}</div>
          </div>
          
          <div className="info_row border_bottom">
            <div className="info_label">Visiting Flat</div>
            <div className="info_value fw_bold">Flat No. {visitor.flatNumber || "N/A"}</div>
          </div>

          <div className="info_row border_bottom">
            <div className="info_label">Reason</div>
            <div className="info_value">{visitor.reason || "N/A"}</div>
          </div>

          <div className="info_row border_bottom">
            <div className="info_label">From / Company</div>
            <div className="info_value">{visitor.from || "N/A"}</div>
          </div>

          <div className="info_row border_bottom">
            <div className="info_label">Entry Time</div>
            <div className="info_value date_time">
              <span>{new Date(visitor.timestamp).toLocaleDateString()}</span>
              <span>{new Date(visitor.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
            </div>
          </div>
        </div>

        {/* Action Button */}
        <button className="primary_button details_cta" onClick={() => navigate(-1)}>
          Done
        </button>
      </div>
    </div>
  );
};

export default VisitorDetails;
