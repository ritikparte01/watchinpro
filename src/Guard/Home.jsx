import React, { useState, useEffect, useRef } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { supabase } from "../supabase";
import { markVisitorTimedOut } from "../redux/store";
import { Skeleton } from "boneyard-js/react";

const T = {
  ink:    '#1B1E28',
  ink2:   '#8A8E9B',
  teal:   '#10B981',
  orange: '#F59E0B',
  purple: '#A855F7',
  red:    '#EF4444',
  bg:     '#F7F8F9',
  font:   '"Inter", -apple-system, sans-serif',
};

/* ── Timer Hook ─────────────────────────────────────────── */
function useCountdown(visitor, dispatch) {
  const fired = useRef(false);
  const est   = String(visitor.estTime || '').toLowerCase();
  const raw   = parseInt(est, 10) || 20;
  const total = est.includes('s') && !est.includes('m') ? raw : raw * 60;
  const [left, setLeft] = useState(0);

  useEffect(() => {
    const calc = () => Math.max(0, total - Math.floor((Date.now() - new Date(visitor.timestamp)) / 1000));
    setLeft(calc());
    const id = setInterval(() => {
      const r = calc();
      setLeft(r);
      if (r === 0 && !fired.current) {
        fired.current = true;
        dispatch(markVisitorTimedOut({ id: visitor.id }));
      }
    }, 1000);
    return () => clearInterval(id);
  }, [visitor.timestamp, total, visitor.id, dispatch]);

  const pct = total > 0 ? Math.min(100, Math.round(((total - left) / total) * 100)) : 100;
  return { left, pct };
}

/* ── Home ───────────────────────────────────────────────── */
export default function Home() {
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 2000);
    return () => clearTimeout(timer);
  }, []);

  const dispatch    = useDispatch();
  const navigate    = useNavigate();
  const currentUser = useSelector(s => s.users.current);
  const visitors    = useSelector(s => s.visitors?.list || []);
  const panicAlerts = useSelector(s => s.panicAlerts?.list || []).filter(p => p.status === 'active');
  const serviceRequests = useSelector(s => s.serviceRequests?.list || []).filter(r => r.status === 'open');
  const users       = useSelector(s => s.users.list || []);

  const pending  = visitors.filter(v => v.status === 'pending');
  const approved = visitors.filter(v => v.status !== 'pending' && v.status !== 'rejected');
  const logs     = approved.filter(v => !v.timedOut);
  const recent   = approved.filter(v =>  v.timedOut);

  // Time based greeting
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning,' : hour < 17 ? 'Good afternoon,' : 'Good evening,';

  return (
    <Skeleton name="guard-home" loading={loading}>
      <div style={{ minHeight:'100svh', fontFamily:T.font, paddingBottom:110, background:T.bg }}>

      {/* ── Header ──────────────────────────────────────── */}
      <div style={{ padding: `calc(env(safe-area-inset-top) + 24px) 24px 20px`, display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
        <div>
          <p style={{ margin:'0 0 4px', fontSize:14, color:T.ink2, fontWeight:600 }}>{greeting}</p>
          <h1 style={{ margin:0, fontSize:28, fontWeight:900, color:T.ink, letterSpacing:-0.5 }}>
            {currentUser?.name || 'Guard'}
          </h1>
        </div>
        <div>
          <img 
            src={currentUser?.photo || `https://ui-avatars.com/api/?name=${encodeURIComponent(currentUser?.name||'G')}&background=E6F8F3&color=10B981&size=100`}
            alt="User" 
            style={{ width:40, height:40, borderRadius:14, objectFit:'cover', border:'1px solid rgba(0,0,0,0.05)' }} 
          />
        </div>
      </div>

      {/* ── Panic Alerts ───────────────────────────────── */}
      {panicAlerts.length > 0 && (
        <div style={{ padding: '0 24px 20px' }}>
          {panicAlerts.map(alert => {
            const resident = users.find(u => u.id === alert.resident_id);
            return (
              <div key={alert.id} style={{ background: '#FEF2F2', border: '2px solid #FCA5A5', borderRadius: 20, padding: 18, display: 'flex', alignItems: 'center', gap: 14, marginBottom: 16 }}>
                <div style={{ width: 44, height: 44, borderRadius: 12, background: '#EF4444', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
                </div>
                <div style={{ flex: 1 }}>
                  <h3 style={{ margin: '0 0 2px', fontSize: 16, fontWeight: 900, color: '#991B1B' }}>EMERGENCY SOS</h3>
                  <p style={{ margin: 0, fontSize: 13, color: '#B91C1C', fontWeight: 700 }}>Flat {resident?.flatNumber || '—'} &bull; {resident?.name || 'Resident'}</p>
                </div>
                <button 
                  onClick={async () => {
                    await supabase.from('panic_alerts').update({ status: 'resolved', resolved_by: currentUser?.id }).eq('id', alert.id);
                  }}
                  style={{ background: '#fff', border: 'none', color: '#EF4444', padding: '10px 16px', borderRadius: 12, fontSize: 13, fontWeight: 800, cursor: 'pointer', boxShadow: '0 4px 10px rgba(239,68,68,0.1)' }}
                >
                  Resolve
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* ── Service Requests ─────────────────────────────── */}
      <div style={{ padding:'0 24px 20px' }}>
        <h2 className="section_title">Service Requests &middot; {serviceRequests.length}</h2>
        {serviceRequests.length === 0 ? (
          <div className="dashed_card">
            <p>No active service requests</p>
          </div>
        ) : (
          serviceRequests.map(r => {
            const resident = users.find(u => u.id === r.resident_id);
            return (
              <div key={r.id} className="smart_card" style={{ padding:16, marginBottom:12, display:'flex', alignItems:'center', gap:14 }}>
                <div style={{ width:44, height:44, borderRadius:12, background:'#F5EEFD', color:T.purple, display:'flex', alignItems:'center', justifyContent:'center' }}>
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.77 3.77z"/></svg>
                </div>
                <div style={{ flex:1 }}>
                  <p style={{ margin:'0 0 2px', fontSize:15, fontWeight:800, color:T.ink }}>{r.category}</p>
                  <p style={{ margin:0, fontSize:13, color:T.ink2, fontWeight:500 }}>Flat {resident?.flatNumber || '—'} &bull; {r.preferred_time || 'ASAP'}</p>
                </div>
                <button 
                  onClick={async () => {
                    await supabase.from('service_requests').update({ status: 'in-progress' }).eq('id', r.id);
                  }}
                  style={{ background:T.ink, color:'#fff', border:'none', padding:'8px 12px', borderRadius:10, fontSize:12, fontWeight:700, cursor:'pointer' }}
                >
                  Attend
                </button>
              </div>
            );
          })
        )}
      </div>

      {/* ── Top Scroll Grid (4 Items) ───────────────────── */}
      <div className="top_actions">
        <div onClick={()=>navigate('/guard/add-visitor')} className="action_card">
          <div className="action_icon" style={{ background:'#E6F8F3', color:T.teal }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          </div>
          <p className="action_label">Add Visitor</p>
        </div>
        
        <div onClick={()=>navigate('/guard/verify-pass')} className="action_card">
          <div className="action_icon" style={{ background:'#FEECEB', color:T.red }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/></svg>
          </div>
          <p className="action_label">Verify Pass</p>
        </div>

        <div onClick={()=>navigate('/guard/announce')} className="action_card">
          <div className="action_icon" style={{ background:'#F5EEFD', color:T.purple }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
          </div>
          <p className="action_label">Announce</p>
        </div>

        <div onClick={()=>navigate('/guard/deliveries')} className="action_card">
          <div className="action_icon" style={{ background:'#FFF4E5', color:T.orange }}>
           <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>
          </div>
          <p className="action_label">Deliveries</p>
        </div>
      </div>

      {/* ── Active Logs ─────────────────────────────────── */}
      <div style={{ padding:'10px 24px 20px' }}>
        <h2 className="section_title">Active Logs &middot; {logs.length}</h2>
        
        {logs.length === 0 ? (
          <div className="dashed_card">
            <p>No active visitor logs</p>
          </div>
        ) : (
          logs.map(v => <ActiveLogCard key={v.id} visitor={v} />)
        )}
      </div>

      {/* ── Recent Visitors ─────────────────────────────── */}
      <div style={{ padding:'10px 24px 20px' }}>
        <h2 className="section_title">Recent Visitors &middot; {recent.length + pending.length}</h2>
        
        {pending.map(v => (
          <div key={v.id} className="smart_card" style={{ padding:16, marginBottom:12, display:'flex', alignItems:'center', gap:14 }}>
            <div style={{ width:44, height:44, borderRadius:12, background:'#FFF4E5', border:'1px solid rgba(245,158,11,0.1)', color:T.orange, display:'flex', alignItems:'center', justifyContent:'center', fontSize:18, fontWeight:800 }}>
              {v.name?.charAt(0).toUpperCase()||'?'}
            </div>
            <div style={{ flex:1 }}>
              <p style={{ margin:'0 0 4px', fontSize:15, fontWeight:800, color:T.ink }}>{v.name}</p>
              <p style={{ margin:0, fontSize:13, color:T.ink2, fontWeight:500 }}>Flat {v.flatNumber}</p>
            </div>
            <span style={{ background:'#FFF4E5', color:T.orange, padding:'4px 10px', borderRadius:20, fontSize:12, fontWeight:800 }}>Waiting</span>
          </div>
        ))}

        {recent.map(v => (
          <div key={v.id} className="smart_card" style={{ padding:16, marginBottom:12, display:'flex', alignItems:'center', gap:14 }}>
            <div style={{ width:44, height:44, borderRadius:12, background:'#F9FAFB', border:'1px solid #F3F4F6', display:'flex', alignItems:'center', justifyContent:'center', overflow:'hidden' }}>
              {v.photo 
                ? <img src={v.photo} style={{ width:'100%', height:'100%', objectFit:'cover' }} onError={(e) => e.target.style.display='none'} alt=""/> 
                : <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#D1D5DB" strokeWidth="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
              }
            </div>
            <div style={{ flex:1 }}>
              <p style={{ margin:'0 0 4px', fontSize:15, fontWeight:800, color:T.ink }}>{v.name}</p>
              <p style={{ margin:0, fontSize:13, color:T.ink2, fontWeight:500 }}>Flat {v.flatNumber} &bull; {v.from||'Visit'}</p>
            </div>
            <span style={{ background:'#E6F8F3', color:T.teal, padding:'4px 10px', borderRadius:20, fontSize:12, fontWeight:800 }}>Done</span>
          </div>
        ))}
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
        <div onClick={()=>navigate('/guard/home')} style={{
          width:52, height:52, borderRadius:'50%', background:T.orange,
          display:'flex', alignItems:'center', justifyContent:'center', color:'#fff', cursor:'pointer',
          boxShadow:`0 8px 20px rgba(245,158,11,0.3)`
        }}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="1"><path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/></svg>
        </div>
        <div onClick={()=>alert('Search functionality coming soon')} style={{ display:'flex', alignItems:'center', justifyContent:'center', width:52, height:52, cursor:'pointer' }}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={T.ink} strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        </div>
        <div onClick={()=>navigate('/guard/add-visitor')} style={{ display:'flex', alignItems:'center', justifyContent:'center', width:52, height:52, cursor:'pointer' }}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={T.ink} strokeWidth="2" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
        </div>
        <div onClick={()=>navigate('/guard/home')} style={{ display:'flex', alignItems:'center', justifyContent:'center', width:52, height:52, cursor:'pointer' }}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={T.ink} strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
        </div>
        <div onClick={()=>navigate('/profile')} style={{ display:'flex', alignItems:'center', justifyContent:'center', width:52, height:52, cursor:'pointer' }}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={T.ink} strokeWidth="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
        </div>
      </div>
      </div>
    </Skeleton>
  );
}

function ActiveLogCard({ visitor }) {
  const dispatch = useDispatch();
  const { left, pct } = useCountdown(visitor, dispatch);
  const color = left < 60 ? T.orange : T.teal;

  return (
    <div className="smart_card fade-up" style={{ padding:16, marginBottom:12, background:'#FFF', overflow:'hidden', position:'relative' }}>
      <div style={{ display:'flex', alignItems:'center', gap:14, position:'relative', zIndex:2 }}>
        <div style={{ width:44, height:44, borderRadius:12, background:`${color}15`, display:'flex', alignItems:'center', justifyContent:'center', overflow:'hidden' }}>
          {visitor.photo 
            ? <img src={visitor.photo} style={{ width:'100%', height:'100%', objectFit:'cover' }} alt=""/> 
            : <span style={{ fontSize:18, fontWeight:800, color }}>{visitor.name?.charAt(0)||'?'}</span>
          }
        </div>
        <div style={{ flex:1 }}>
          <p style={{ margin:'0 0 4px', fontSize:15, fontWeight:800, color:T.ink }}>{visitor.name}</p>
          <p style={{ margin:0, fontSize:13, color:T.ink2, fontWeight:500 }}>Flat {visitor.flatNumber}</p>
        </div>
        <div style={{ display:'flex', flexDirection:'column', alignItems:'flex-end' }}>
          <span style={{ fontSize:15, fontWeight:800, color }}>
            {left > 60 ? `${Math.floor(left/60)}m` : `${left}s`}
          </span>
          <span style={{ fontSize:11, color:T.ink2, fontWeight:600 }}>Left</span>
        </div>
      </div>
      
      <div style={{ position:'absolute', bottom:0, left:0, height:3, background:'#F3F4F6', width:'100%', zIndex:1 }}>
        <div style={{ width:`${pct}%`, height:'100%', background:color, transition:'width 1s linear' }} />
      </div>
    </div>
  );
}
