import React from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { resetCurrentUser } from "../redux/store";
import "./Profile.css";

const T = {
  ink:    '#111827',
  ink2:   '#6B7280',
  teal:   '#10B981',
  orange: '#F59E0B',
  dark:   '#1F222B',
  font:   '"Inter", -apple-system, sans-serif',
};

const Profile = () => {
  const currentUser = useSelector((state) => state.users.current);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  if (!currentUser) {
    return (
      <div style={{ minHeight:'100svh', display:'flex', alignItems:'center', justifyContent:'center', fontFamily:T.font }}>
        No user logged in.
      </div>
    );
  }

  const isGuard = currentUser.role === "guard";
  const avatarUrl = currentUser.photo ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(currentUser.name)}&background=10B981&color=fff&size=200`;

  const handleLogout = () => {
    dispatch(resetCurrentUser());
    navigate("/");
  };

  const handleBack = () => {
    navigate(isGuard ? "/guard" : "/resident");
  };

  return (
    <div style={{ minHeight:'100svh', background:'transparent', fontFamily:T.font }}>
      
      {/* ── Header ──────────────────────────────────────── */}
      <div style={{ padding:'24px 24px 10px', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
        <button onClick={handleBack} style={{
          width:44, height:44, borderRadius:16, background:'#fff', border:'none',
          boxShadow:'0 4px 12px rgba(0,0,0,0.04)', display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer'
        }}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={T.ink} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
        </button>
        <h2 style={{ margin:0, fontSize:18, fontWeight:700, color:T.ink }}>Profile</h2>
        <div style={{ width:44 }} />
      </div>

      {/* ── Top Hero Image ──────────────────────────────── */}
      <div style={{ padding:'0 24px', marginTop:20, marginBottom:30, display:'flex', flexDirection:'column', alignItems:'center' }}>
        <div style={{ position:'relative', marginBottom:20 }}>
          <div style={{ width:120, height:120, borderRadius:'50%', background:'#fff', padding:4, boxShadow:'0 12px 32px rgba(0,0,0,0.08)' }}>
            <img src={avatarUrl} alt="Avatar" style={{ width:'100%', height:'100%', borderRadius:'50%', objectFit:'cover' }} />
          </div>
          <button style={{
            position:'absolute', bottom:0, right:0, width:36, height:36, borderRadius:'50%', background:T.teal, border:'3px solid #fff',
            display:'flex', alignItems:'center', justifyContent:'center', color:'#fff', cursor:'pointer'
          }}>
             <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
          </button>
        </div>
        <h1 style={{ margin:'0 0 6px', fontSize:26, fontWeight:800, color:T.ink, letterSpacing:-0.5 }}>{currentUser.name}</h1>
        <p style={{ margin:0, fontSize:15, color:T.ink2, fontWeight:500 }}>
          {currentUser.phone}
        </p>
      </div>

      <div style={{ padding:'0 24px', marginBottom:40 }}>
        <div className="smart_card" style={{ padding:24 }}>
          
          <div style={{ display:'flex', alignItems:'center', gap:16, marginBottom:24 }}>
            <div style={{ width:48, height:48, borderRadius:16, background:`${T.teal}15`, color:T.teal, display:'flex', alignItems:'center', justifyContent:'center' }}>
               <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
            </div>
            <div style={{ flex:1 }}>
              <p style={{ margin:'0 0 4px', fontSize:13, color:T.ink2, fontWeight:500 }}>Account Type</p>
              <h3 style={{ margin:0, fontSize:16, fontWeight:700, color:T.ink, textTransform:'capitalize' }}>{currentUser.role} Account</h3>
            </div>
          </div>

          {!isGuard && currentUser.flatNumber && (
            <div style={{ display:'flex', alignItems:'center', gap:16, marginBottom:24 }}>
              <div style={{ width:48, height:48, borderRadius:16, background:'#F3F4F6', color:T.ink2, display:'flex', alignItems:'center', justifyContent:'center' }}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
              </div>
              <div style={{ flex:1 }}>
                <p style={{ margin:'0 0 4px', fontSize:13, color:T.ink2, fontWeight:500 }}>Apartment</p>
                <h3 style={{ margin:0, fontSize:16, fontWeight:700, color:T.ink }}>Flat {currentUser.flatNumber}</h3>
              </div>
            </div>
          )}

          <div style={{ display:'flex', alignItems:'center', gap:16 }}>
            <div style={{ width:48, height:48, borderRadius:16, background:'rgba(245,158,11,0.1)', color:T.orange, display:'flex', alignItems:'center', justifyContent:'center' }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M22 17H2a3 3 0 0 0 3-3V9a7 7 0 0 1 14 0v5a3 3 0 0 0 3 3zm-8.27 4a2 2 0 0 1-3.46 0"/></svg>
            </div>
            <div style={{ flex:1 }}>
              <p style={{ margin:'0 0 4px', fontSize:13, color:T.ink2, fontWeight:500 }}>Notifications</p>
              <h3 style={{ margin:0, fontSize:16, fontWeight:700, color:T.ink }}>Push & SMS</h3>
            </div>
            <div style={{ width:44, height:24, borderRadius:24, background:T.teal, position:'relative' }}>
              <div style={{ position:'absolute', top:2, right:2, width:20, height:20, borderRadius:'50%', background:'#fff' }} />
            </div>
          </div>

        </div>
      </div>

      <div style={{ padding:'0 24px', paddingBottom:40 }}>
        <button onClick={handleLogout} style={{
          width:'100%', height:56, borderRadius:20, background:'#FEF2F2', border:'none',
          color:'#EF4444', fontSize:16, fontWeight:700, display:'flex', alignItems:'center', justifyContent:'center', gap:10, cursor:'pointer'
        }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
          Sign Out
        </button>
      </div>

    </div>
  );
};

export default Profile;
