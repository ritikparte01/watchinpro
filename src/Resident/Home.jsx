import React, { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { updateVisitorStatus, markAllRead } from "../redux/store";
import { supabase } from "../supabase";

const T = {
  ink:    '#1B1E28',
  ink2:   '#8A8E9B',
  teal:   '#10B981',
  orange: '#F59E0B',
  purple: '#A855F7',
  bg:     '#F7F8F9',
  font:   '"Inter", -apple-system, sans-serif',
};

export default function ResidentHome() {
  const currentUser     = useSelector(s => s.users.current);
  const visitors        = useSelector(s => s.visitors?.list || []);
  const deliveries      = useSelector(s => s.deliveries?.list || []);
  const announcements   = useSelector(s => s.announcements?.list || []);
  const readCount       = useSelector(s => s.announcements?.readCount || 0);
  const navigate        = useNavigate();
  const dispatch        = useDispatch();
  const [showFlyout, setShowFlyout] = useState(false);

  const unreadCount = Math.max(0, announcements.length - readCount);
  const pendingRequests = visitors.filter(v => v.status === 'pending' && v.flatNumber === currentUser?.flatNumber);
  const myPackages      = deliveries.filter(d => d.flatNumber === currentUser?.flatNumber);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning,' : hour < 17 ? 'Good afternoon,' : 'Good evening,';

  const handleAction = async (id, status) => {
    dispatch(updateVisitorStatus({ id, status }));
    const newTs = status === 'approved' ? new Date().toISOString() : undefined;
    const payload = newTs ? { status, timestamp: newTs } : { status };
    await supabase.from('visitors').update(payload).eq('id', id);
  };

  const handleBellClick = () => {
    setShowFlyout(!showFlyout);
    if (unreadCount > 0) dispatch(markAllRead());
  };

  return (
    <div style={{ minHeight:'100svh', fontFamily:T.font, paddingBottom:110, background:T.bg }}>

      {/* ── Header ──────────────────────────────────────── */}
      <div style={{ padding: `calc(env(safe-area-inset-top) + 24px) 24px 20px`, display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
        <div>
          <p style={{ margin:'0 0 4px', fontSize:14, color:T.ink2, fontWeight:600 }}>{greeting}</p>
          <h1 style={{ margin:0, fontSize:28, fontWeight:900, color:T.ink, letterSpacing:-0.5 }}>
            {currentUser?.name || 'Resident'}
          </h1>
        </div>
        <div style={{ position:'relative' }}>
          <img 
            onClick={handleBellClick}
            src={currentUser?.photo || `https://ui-avatars.com/api/?name=${encodeURIComponent(currentUser?.name||'R')}&background=E6F8F3&color=10B981&size=100`}
            alt="User" 
            style={{ width:40, height:40, borderRadius:14, objectFit:'cover', border:'1px solid rgba(0,0,0,0.05)', cursor:'pointer' }} 
          />
          {unreadCount > 0 && <span style={{ position:'absolute', top:-4, right:-4, width:12, height:12, background:T.orange, borderRadius:'50%', border:'2px solid #fff' }} />}
          
          {/* Panic Button */}
          <button 
            onClick={async () => {
              if(window.confirm('Trigger SOS Emergency Alert?')) {
                const { error } = await supabase.from('panic_alerts').insert({ resident_id: currentUser?.id });
                if(!error) alert('SOS Alert Sent to Guard Station!');
              }
            }}
            style={{ position:'absolute', top:0, right:50, width:40, height:40, borderRadius:14, background:'#FEF2F2', border:'1px solid #FEE2E2', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', color:'#EF4444' }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
          </button>
          
          {/* Notifications Flyout */}
          {showFlyout && (
            <div className="smart_card" style={{ position:'absolute', top:48, right:0, width:300, zIndex:100, overflow:'hidden', padding:0 }}>
              <div style={{ padding:'16px 20px 12px', borderBottom:'1px solid #F3F4F6', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                <h3 style={{ margin:0, fontSize:14, fontWeight:700, color:T.ink }}>Notices</h3>
                <button onClick={()=>setShowFlyout(false)} style={{ background:'#F3F4F6', border:'none', width:26, height:26, borderRadius:'50%', cursor:'pointer' }}>×</button>
              </div>
              <div style={{ maxHeight:300, overflowY:'auto' }}>
                {announcements.length === 0 ? (
                  <div style={{ padding:'28px 20px', textAlign:'center', color:T.ink2, fontSize:13, fontWeight:600 }}>No notices yet</div>
                ) : (
                  announcements.map((a, i) => (
                    <div key={a.id} style={{ padding:'12px 20px', borderBottom: i < announcements.length - 1 ? '1px solid #F9FAFB' : 'none', display:'flex', gap:10 }}>
                      <div style={{ width:32, height:32, borderRadius:10, background:`${T.purple}15`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:16 }}>📢</div>
                      <div>
                        <p style={{ margin:'0 0 2px', fontSize:13, fontWeight:700, color:T.ink }}>{a.title}</p>
                        <p style={{ margin:'0 0 4px', fontSize:12, color:T.ink2, lineHeight:1.4 }}>{a.message}</p>
                        <span style={{ fontSize:10, color:'#9CA3AF', fontWeight:600 }}>{new Date(a.timestamp).toLocaleString([], { month:'short', day:'numeric', hour:'2-digit', minute:'2-digit' })}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Top Scroll Grid (Resident Features) ─────────── */}
      <div className="top_actions">
        <div onClick={()=>navigate('/resident/pre-approve')} className="action_card">
          <div className="action_icon" style={{ background:'#E6F8F3', color:T.teal }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><line x1="20" y1="8" x2="20" y2="14"/><line x1="23" y1="11" x2="17" y2="11"/></svg>
          </div>
          <p className="action_label">Pre-Approve</p>
        </div>
        
        <div onClick={()=>navigate('/resident/service-request')} className="action_card">
          <div className="action_icon" style={{ background:'#F5EEFD', color:T.purple }}>
             <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.77 3.77z"/></svg>
          </div>
          <p className="action_label">Service Req</p>
        </div>

        <div onClick={()=>navigate('/profile')} className="action_card">
          <div className="action_icon" style={{ background:'#FFF4E5', color:T.orange }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
          </div>
          <p className="action_label">Profile</p>
        </div>
      </div>

      {/* ── Pending Approvals ───────────────────────────── */}
      <div style={{ padding:'10px 24px 20px' }}>
        <h2 className="section_title">PENDING APPROVALS &middot; {pendingRequests.length}</h2>
        
        {pendingRequests.length === 0 ? (
          <div className="dashed_card">
            <p>No pending visitor requests</p>
          </div>
        ) : (
          pendingRequests.map(v => (
            <div key={v.id} className="smart_card fade-up" style={{ padding:18, marginBottom:16 }}>
              <div style={{ display:'flex', gap:14, alignItems:'center', marginBottom:18 }}>
                <div style={{ width:48, height:48, borderRadius:14, background:'#FFF4E5', color:T.orange, display:'flex', alignItems:'center', justifyContent:'center', fontSize:20, fontWeight:800 }}>
                  {v.name?.charAt(0).toUpperCase() || '?'}
                </div>
                <div style={{ flex:1 }}>
                  <h4 style={{ margin:'0 0 4px', fontSize:16, fontWeight:800, color:T.ink }}>{v.name}</h4>
                  <p style={{ margin:0, fontSize:13, color:T.ink2, fontWeight:500 }}>
                    {v.reason || 'Visit'} &middot; From {v.from || '—'}
                  </p>
                </div>
              </div>
              
              <div style={{ display:'flex', gap:12 }}>
                <button onClick={() => handleAction(v.id, 'rejected')} style={{
                  flex:1, padding:14, background:'#FEF2F2', color:'#EF4444', border:'none', borderRadius:16,
                  fontWeight:800, cursor:'pointer', fontSize:14, display:'flex', alignItems:'center', justifyContent:'center', gap:6
                }}>
                  Reject
                </button>
                <button onClick={() => handleAction(v.id, 'approved')} style={{
                  flex:1, padding:14, background:T.ink, color:'#fff', border:'none', borderRadius:16,
                  fontWeight:800, cursor:'pointer', fontSize:14, display:'flex', alignItems:'center', justifyContent:'center', gap:6,
                }}>
                  Approve
                </button>
              </div>
            </div>
          ))
        )}
      </div>

       {/* ── Recent Packages ────────────────────────────── */}
       <div style={{ padding:'10px 24px 20px' }}>
        <h2 className="section_title">Deliveries &middot; {myPackages.length}</h2>
        {myPackages.length === 0 ? (
          <div className="dashed_card">
             <p>No recent deliveries</p>
          </div>
        ) : (
          myPackages.map(d => (
            <div key={d.id} className="smart_card" style={{ padding:16, marginBottom:12, display:'flex', alignItems:'center', gap:14 }}>
              <div style={{ width:44, height:44, borderRadius:12, background:'#F5EEFD', color:T.purple, display:'flex', alignItems:'center', justifyContent:'center' }}>
                 <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>
              </div>
              <div style={{ flex:1 }}>
                <p style={{ margin:'0 0 4px', fontSize:15, fontWeight:800, color:T.ink }}>{d.company}</p>
                <p style={{ margin:0, fontSize:13, color:T.ink2, fontWeight:500 }}>Left at gate &middot; {new Date(d.timestamp).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}</p>
              </div>
            </div>
          ))
        )}
       </div>

      {/* ── Floating Glass Bottom Nav ───────────────────── */}
      <div style={{
        position:'fixed', 
        bottom:`calc(24px + env(safe-area-inset-bottom))`, 
        left:24, right:24,
        height:68, background:'rgba(255, 255, 255, 0.70)', 
        backdropFilter:'blur(24px) saturate(180%)',
        border:'1px solid rgba(255,255,255,0.85)',
        borderRadius:34,
        display:'flex', justifyContent:'space-between', alignItems:'center',
        padding:'0 8px',
        boxShadow:'0 16px 40px rgba(0,0,0,0.06)',
        zIndex:50
      }}>
        
        {/* Home (Active - Orange Circle) */}
        <div onClick={()=>navigate('/resident/home')} style={{
          width:52, height:52, borderRadius:'50%', background:T.orange,
          display:'flex', alignItems:'center', justifyContent:'center', color:'#fff', cursor:'pointer',
          boxShadow:`0 8px 20px rgba(245,158,11,0.3)`
        }}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="1"><path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/></svg>
        </div>

        {/* Search */}
        <div onClick={()=>alert('Search functionality coming soon')} style={{ display:'flex', alignItems:'center', justifyContent:'center', width:52, height:52, cursor:'pointer' }}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={T.ink} strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        </div>

        {/* FAB (Add/Scan) */}
        <div onClick={()=>alert('Scanner coming soon')} style={{ display:'flex', alignItems:'center', justifyContent:'center', width:52, height:52, cursor:'pointer' }}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={T.ink} strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>
        </div>

        {/* Visitors */}
        <div onClick={()=>navigate('/resident/home')} style={{ display:'flex', alignItems:'center', justifyContent:'center', width:52, height:52, cursor:'pointer' }}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={T.ink} strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
        </div>

        {/* Profile */}
        <div onClick={()=>navigate('/profile')} style={{ display:'flex', alignItems:'center', justifyContent:'center', width:52, height:52, cursor:'pointer' }}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={T.ink} strokeWidth="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
        </div>

      </div>

    </div>
  );
}
