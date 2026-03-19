import React from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { resetCurrentUser } from "../redux/store";
import "./Profile.css";

const Profile = () => {
  const currentUser = useSelector((state) => state.users.current);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  if (!currentUser) {
    return (
      <div className="profile_container flex items-center justify-center min-h-screen">
        <p>No user data available. Please <span style={{ color: '#3B82F6', cursor: 'pointer', textDecoration: 'underline' }} onClick={() => navigate('/')}>login</span>.</p>
      </div>
    );
  }

  const handleSignOut = () => {
    dispatch(resetCurrentUser());
    navigate('/');
  };

  return (
    <div className="profile_container bg-gray-50 min-h-screen pb-10">
      <div className="profile_header relative bg-white shadow-sm pt-12 pb-8 px-6 text-center">
        <svg
          className="back_arrow absolute top-6 left-6 cursor-pointer"
          xmlns="http://www.w3.org/2000/svg"
          width="10"
          height="15"
          viewBox="0 0 10 15"
          fill="none"
          onClick={() => navigate(-1)}
        >
          <path
            d="M4.05334 7L8.77334 2.28C9.02167 2.03018 9.16106 1.69225 9.16106 1.34C9.16106 0.98775 9.02167 0.649814 8.77334 0.399998C8.64939 0.275026 8.50192 0.175834 8.33944 0.108142C8.17696 0.0404506 8.00269 0.00559998 7.82667 0.00559998C7.65066 0.00559998 7.47638 0.0404506 7.3139 0.108142C7.15142 0.175834 7.00396 0.275026 6.88001 0.399998L1.22667 6.05333C1.1017 6.17728 1.00251 6.32475 0.934818 6.48723C0.867127 6.64971 0.832275 6.82398 0.832275 7C0.832275 7.17601 0.867127 7.35029 0.934818 7.51277C1.00251 7.67525 1.1017 7.82271 1.22667 7.94666L6.88001 13.6667C7.00459 13.7902 7.15235 13.888 7.3148 13.9544C7.47725 14.0207 7.6512 14.0543 7.82667 14.0533C8.00215 14.0543 8.1761 14.0207 8.33855 13.9544C8.501 13.888 8.64875 13.7902 8.77334 13.6667C9.02167 13.4168 9.16106 13.0789 9.16106 12.7267C9.16106 12.3744 9.02167 12.0365 8.77334 11.7867L4.05334 7Z"
            fill="#111827"
          />
        </svg>

        <div className="avatar_wrapper mx-auto mt-4 w-28 h-28 rounded-full border-4 border-white shadow-xl overflow-hidden bg-gray-100 flex items-center justify-center">
          {currentUser.photo ? (
            <img src={currentUser.photo} alt={currentUser.name} className="w-full h-full object-cover" />
          ) : (
            <span className="text-4xl font-bold text-gray-400">
              {currentUser.name ? currentUser.name.charAt(0).toUpperCase() : "U"}
            </span>
          )}
        </div>

        <h2 className="text-2xl font-bold text-gray-900 mt-4 tracking-tight">{currentUser.name || "Unknown User"}</h2>
        <p className="text-sm font-medium text-gray-500 capitalize">{currentUser.type}</p>
      </div>

      <div className="profile_details px-6 mt-8 space-y-4">
        <div className="detail_card bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between">
          <div className="text-left">
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider block mb-1">Mobile Number</span>
            <span className="text-base font-bold text-gray-900">+91 {currentUser.mobile}</span>
          </div>
          <div className="icon_circle w-10 h-10 rounded-full bg-blue-50 text-blue-500 flex items-center justify-center">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
            </svg>
          </div>
        </div>

        {currentUser.type === 'guard' && (
          <div className="detail_card bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between">
            <div className="text-left">
              <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider block mb-1">Joining Date</span>
              <span className="text-base font-bold text-gray-900">{currentUser.joiningDate || "N/A"}</span>
            </div>
            <div className="icon_circle w-10 h-10 rounded-full bg-green-50 text-green-500 flex items-center justify-center">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
            </div>
          </div>
        )}

        {currentUser.type === 'resident' && (
          <div className="detail_card bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between">
            <div className="text-left">
              <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider block mb-1">Living Since Date</span>
              <span className="text-base font-bold text-gray-900">{currentUser.livingSinceDate || "N/A"}</span>
            </div>
            <div className="icon_circle w-10 h-10 rounded-full bg-purple-50 text-purple-500 flex items-center justify-center">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>
            </div>
          </div>
        )}

        <button
          onClick={handleSignOut}
          className="mt-8 w-full py-4 bg-white border border-red-100 text-red-500 rounded-2xl font-bold shadow-sm flex items-center justify-center gap-2 hover:bg-red-50 transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
          Sign Out
        </button>
      </div>
    </div>
  );
};

export default Profile;
