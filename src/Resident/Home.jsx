import React, { useState } from 'react';
import logo from "../../public/images/logo/logo_line.png";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { updateVisitorStatus, markAllRead } from "../redux/store";
import { supabase } from "../supabase";

const ResidentHome = () => {
    const currentUser = useSelector((state) => state.users.current);
    const visitors = useSelector((state) => state.visitors?.list || []);
    const deliveries = useSelector((state) => state.deliveries?.list || []);
    const announcements = useSelector((state) => state.announcements?.list || []);
    const readCount = useSelector((state) => state.announcements?.readCount || 0);
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const [showFlyout, setShowFlyout] = useState(false);

    const unreadCount = Math.max(0, announcements.length - readCount);

    const handleBellClick = () => {
      setShowFlyout(v => !v);
      if (unreadCount > 0) dispatch(markAllRead());
    };

    const pendingRequests = visitors.filter(
      v => v.status === 'pending' && v.flatNumber === currentUser?.flatNumber
    );

    const myPackages = deliveries.filter(
      d => d.flatNumber === currentUser?.flatNumber
    );

    const handleAction = async (id, status) => {
      dispatch(updateVisitorStatus({ id, status }));
      const newTimestamp = status === 'approved' ? new Date().toISOString() : undefined;
      const updatePayload = newTimestamp ? { status, timestamp: newTimestamp } : { status };
      await supabase.from('visitors').update(updatePayload).eq('id', id);
    };

    const avatarUrl = currentUser?.photo ||
      `https://ui-avatars.com/api/?name=${encodeURIComponent(currentUser?.name || 'R')}&background=6366f1&color=fff&size=128`;

    return (
      <div style={{ background: '#F8F9FB', minHeight: '100vh', fontFamily: "'Be Vietnam Pro', sans-serif" }}>

        {/* ── HEADER ─────────────────────────────────────────────── */}
        <div style={{ background: '#FFFFFF', borderBottom: '1px solid #F1F3F5', padding: '0 20px', height: '60px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 50 }}>
          <button onClick={() => navigate('/profile')} style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}>
            <img src={avatarUrl} alt="avatar" style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover', border: '2px solid #E5E7EB' }} />
          </button>
          <img src={logo} alt="Watchin" style={{ height: '28px', width: 'auto' }} />
          <div style={{ position: 'relative' }}>
            <button onClick={handleBellClick} style={{ background: unreadCount > 0 ? '#EEF2FF' : 'transparent', border: 'none', cursor: 'pointer', padding: '8px', borderRadius: '50%', color: '#6B7280', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'background 0.2s' }}>
              <svg viewBox="0 0 24 24" fill="none" stroke={unreadCount > 0 ? '#4F46E5' : 'currentColor'} strokeWidth="1.8" style={{ width: '22px', height: '22px' }}>
                <path d="M14.857 17.082a23.848 23.848 0 0 0 5.454-1.31A8.967 8.967 0 0 1 18 9.75V9A6 6 0 0 0 6 9v.75a8.967 8.967 0 0 1-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 0 1-5.714 0m5.714 0a3 3 0 1 1-5.714 0" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {unreadCount > 0 && (
                <span style={{ position: 'absolute', top: '4px', right: '4px', minWidth: '17px', height: '17px', background: '#EF4444', color: '#fff', borderRadius: '999px', fontSize: '10px', fontWeight: '700', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 3px', border: '2px solid #fff' }}>
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            {/* Notifications Flyout */}
            {showFlyout && (
              <div style={{ position: 'absolute', top: '48px', right: 0, width: '310px', background: '#FFFFFF', borderRadius: '20px', boxShadow: '0 16px 48px rgba(0,0,0,0.14)', border: '1px solid #F1F3F5', zIndex: 100, overflow: 'hidden' }}>
                <div style={{ padding: '16px 20px 12px', borderBottom: '1px solid #F8F9FB', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h3 style={{ margin: 0, fontSize: '14px', fontWeight: '700', color: '#111827', letterSpacing: '0.02em' }}>Announcements</h3>
                  <button onClick={() => setShowFlyout(false)} style={{ background: '#F3F4F6', border: 'none', width: '26px', height: '26px', borderRadius: '50%', color: '#6B7280', fontSize: '16px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>×</button>
                </div>
                <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
                  {announcements.length === 0 ? (
                    <div style={{ padding: '28px 20px', textAlign: 'center', color: '#9CA3AF', fontSize: '13px' }}>No announcements yet</div>
                  ) : (
                    announcements.map((a, i) => (
                      <div key={a.id} style={{ padding: '12px 20px', borderBottom: i < announcements.length - 1 ? '1px solid #F8F9FB' : 'none', display: 'flex', gap: '10px' }}>
                        <div style={{ width: '30px', height: '30px', borderRadius: '50%', background: '#FDF4FF', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: '14px' }}>📢</div>
                        <div>
                          <p style={{ margin: '0 0 2px', fontSize: '13px', fontWeight: '700', color: '#111827' }}>{a.title}</p>
                          <p style={{ margin: '0 0 4px', fontSize: '12px', color: '#4B5563', lineHeight: 1.4 }}>{a.message}</p>
                          <p style={{ margin: 0, fontSize: '10px', color: '#9CA3AF' }}>{new Date(a.timestamp).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ── HERO PROFILE CARD ─────────────────────────────────── */}
        <div style={{ margin: '20px 16px 0', background: 'linear-gradient(135deg, #4F46E5 0%, #7C3AED 100%)', borderRadius: '24px', padding: '24px 20px', color: '#fff', position: 'relative', overflow: 'hidden', boxShadow: '0 8px 32px rgba(79, 70, 229, 0.28)' }}>
          {/* Decorative circles */}
          <div style={{ position: 'absolute', top: '-30px', right: '-20px', width: '130px', height: '130px', borderRadius: '50%', background: 'rgba(255,255,255,0.07)' }} />
          <div style={{ position: 'absolute', bottom: '-40px', left: '-10px', width: '100px', height: '100px', borderRadius: '50%', background: 'rgba(255,255,255,0.05)' }} />

          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', position: 'relative' }}>
            <img src={avatarUrl} alt="avatar" style={{ width: '64px', height: '64px', borderRadius: '50%', objectFit: 'cover', border: '3px solid rgba(255,255,255,0.4)', boxShadow: '0 4px 12px rgba(0,0,0,0.2)' }} />
            <div>
              <h2 style={{ margin: '0 0 4px', fontSize: '20px', fontWeight: '800', letterSpacing: '-0.3px' }}>{currentUser?.name || 'Resident'}</h2>
              <p style={{ margin: '0 0 8px', fontSize: '13px', opacity: 0.8 }}>{currentUser?.mobile}</p>
              <div style={{ display: 'flex', gap: '8px' }}>
                <span style={{ background: 'rgba(255,255,255,0.18)', padding: '3px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: '600', backdropFilter: 'blur(4px)' }}>Flat {currentUser?.flatNumber || '—'}</span>
                <span style={{ background: 'rgba(255,255,255,0.18)', padding: '3px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: '600', backdropFilter: 'blur(4px)', textTransform: 'capitalize' }}>{currentUser?.type || 'Resident'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* ── QUICK STATS ───────────────────────────────────────── */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px', margin: '16px 16px 0' }}>
          {[
            { label: 'Pending', value: pendingRequests.length, color: '#F59E0B', bg: '#FFFBEB' },
            { label: 'Packages', value: myPackages.length, color: '#4F46E5', bg: '#EEF2FF' },
            { label: 'Notices', value: announcements.length, color: '#9333EA', bg: '#FDF4FF' },
          ].map(s => (
            <div key={s.label} style={{ background: s.bg, borderRadius: '16px', padding: '14px 12px', textAlign: 'center' }}>
              <p style={{ margin: '0 0 2px', fontSize: '22px', fontWeight: '800', color: s.color }}>{s.value}</p>
              <p style={{ margin: 0, fontSize: '11px', fontWeight: '600', color: '#6B7280', textTransform: 'uppercase', letterSpacing: '0.04em' }}>{s.label}</p>
            </div>
          ))}
        </div>

        {/* ── INCOMING REQUESTS ─────────────────────────────────── */}
        <div style={{ padding: '24px 16px 0' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
            <div style={{ width: '4px', height: '18px', background: '#F59E0B', borderRadius: '4px' }} />
            <h3 style={{ margin: 0, fontSize: '15px', fontWeight: '800', color: '#111827', letterSpacing: '-0.2px' }}>Incoming Requests</h3>
            {pendingRequests.length > 0 && (
              <span style={{ background: '#FEF3C7', color: '#B45309', borderRadius: '20px', fontSize: '11px', fontWeight: '700', padding: '2px 8px' }}>{pendingRequests.length}</span>
            )}
          </div>

          {pendingRequests.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '28px 20px', background: '#FFFFFF', borderRadius: '20px', border: '1px solid #F1F3F5', boxShadow: '0 2px 8px rgba(0,0,0,0.03)' }}>
              <div style={{ width: '52px', height: '52px', background: '#F3F4F6', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px' }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#9CA3AF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
              </div>
              <p style={{ margin: 0, color: '#6B7280', fontSize: '14px', fontWeight: '500' }}>No pending visitor requests</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {pendingRequests.map(visitor => (
                <div key={visitor.id} style={{ background: '#FFFFFF', borderRadius: '20px', padding: '16px', border: '1px solid #FDE68A', boxShadow: '0 4px 16px rgba(245,158,11,0.08)' }}>
                  <div style={{ display: 'flex', gap: '14px', alignItems: 'center', marginBottom: '14px' }}>
                    {visitor.photo ? (
                      <img src={visitor.photo} alt={visitor.name} style={{ width: '52px', height: '52px', borderRadius: '50%', objectFit: 'cover', border: '2px solid #FDE68A' }} />
                    ) : (
                      <div style={{ width: '52px', height: '52px', borderRadius: '50%', background: 'linear-gradient(135deg, #FDE68A, #F59E0B)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', fontWeight: '800', color: '#92400E' }}>
                        {visitor.name?.charAt(0).toUpperCase() || '?'}
                      </div>
                    )}
                    <div style={{ flex: 1 }}>
                      <h4 style={{ margin: '0 0 6px', fontSize: '16px', fontWeight: '700', color: '#111827' }}>{visitor.name}</h4>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                        <span style={{ fontSize: '11px', background: '#FFFBEB', padding: '3px 8px', borderRadius: '10px', color: '#B45309', fontWeight: '600', border: '1px solid #FEF3C7' }}>{visitor.reason || 'Visit'}</span>
                        <span style={{ fontSize: '11px', background: '#FFFBEB', padding: '3px 8px', borderRadius: '10px', color: '#B45309', fontWeight: '600', border: '1px solid #FEF3C7' }}>From {visitor.from || '—'}</span>
                      </div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button onClick={() => handleAction(visitor.id, 'rejected')} style={{ flex: 1, padding: '12px', background: '#FEF2F2', color: '#EF4444', border: '1px solid #FECACA', borderRadius: '14px', fontWeight: '700', cursor: 'pointer', fontSize: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                      Reject
                    </button>
                    <button onClick={() => handleAction(visitor.id, 'approved')} style={{ flex: 1, padding: '12px', background: 'linear-gradient(135deg, #4F46E5, #7C3AED)', color: 'white', border: 'none', borderRadius: '14px', fontWeight: '700', cursor: 'pointer', fontSize: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', boxShadow: '0 4px 14px rgba(79,70,229,0.25)' }}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><polyline points="20 6 9 17 4 12"/></svg>
                      Accept
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ── MY PACKAGES ───────────────────────────────────────── */}
        <div style={{ padding: '24px 16px 40px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
            <div style={{ width: '4px', height: '18px', background: '#4F46E5', borderRadius: '4px' }} />
            <h3 style={{ margin: 0, fontSize: '15px', fontWeight: '800', color: '#111827', letterSpacing: '-0.2px' }}>My Packages</h3>
            {myPackages.length > 0 && (
              <span style={{ background: '#EEF2FF', color: '#4F46E5', borderRadius: '20px', fontSize: '11px', fontWeight: '700', padding: '2px 8px' }}>{myPackages.length}</span>
            )}
          </div>

          {myPackages.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '28px 20px', background: '#FFFFFF', borderRadius: '20px', border: '1px solid #F1F3F5', boxShadow: '0 2px 8px rgba(0,0,0,0.03)' }}>
              <div style={{ width: '52px', height: '52px', background: '#F3F4F6', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px' }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#9CA3AF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>
              </div>
              <p style={{ margin: 0, color: '#6B7280', fontSize: '14px', fontWeight: '500' }}>No packages for your flat yet</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {myPackages.map(pkg => (
                <div key={pkg.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 16px', background: '#FFFFFF', borderRadius: '18px', border: '1px solid #F1F3F5', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
                  <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                    <div style={{ width: '42px', height: '42px', borderRadius: '14px', background: pkg.status === 'Waiting' ? '#FFFBEB' : '#ECFDF5', color: pkg.status === 'Waiting' ? '#D97706' : '#059669', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>
                    </div>
                    <div>
                      <h4 style={{ margin: '0 0 2px', fontSize: '14px', fontWeight: '700', color: '#111827' }}>{pkg.courier || 'Unknown'}</h4>
                      <span style={{ fontSize: '12px', color: '#9CA3AF' }}>{new Date(pkg.timestamp).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                    </div>
                  </div>
                  <div style={{ background: pkg.status === 'Waiting' ? '#FEF3C7' : '#D1FAE5', color: pkg.status === 'Waiting' ? '#B45309' : '#047857', padding: '5px 12px', borderRadius: '20px', fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                    {pkg.status}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
};

export default ResidentHome;
