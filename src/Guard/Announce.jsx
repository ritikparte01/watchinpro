import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabase';
import { addAnnouncement } from '../redux/store';

const T = {
  ink: '#1B1E28',
  ink2: '#8A8E9B',
  purple: '#A855F7',
  bg: '#F7F8F9',
  font: '"Inter", -apple-system, sans-serif',
};

export default function Announce() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const announcements = useSelector(state => state.announcements?.list || []);
  const currentUser = useSelector(state => state.users.current);

  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!message.trim() || !title.trim()) return;

    setLoading(true);
    const { data, error } = await supabase.from('announcements').insert({
      title: title.trim(),
      message: message.trim(),
      created_by: currentUser?.name || 'Guard',
      timestamp: new Date().toISOString()
    }).select();

    if (error) {
      console.error('Error sending announcement:', error);
      alert('Failed to send announcement: ' + error.message);
    } else if (data && data[0]) {
      dispatch(addAnnouncement(data[0]));
      setTitle('');
      setMessage('');
      alert('Announcement sent successfully!');
    }
    setLoading(false);
  };

  return (
    <div style={{ minHeight: '100vh', background: T.bg, fontFamily: T.font, paddingBottom: 40 }}>
      {/* Header */}
      <div style={{ padding: '24px 20px', background: '#fff', display: 'flex', alignItems: 'center', borderBottom: '1px solid #F3F4F6', position: 'sticky', top: 0, zIndex: 10 }}>
        <button onClick={() => navigate('/guard/home')} style={{ background: 'transparent', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', color: T.ink }}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>
        </button>
        <h1 style={{ margin: '0 0 0 16px', fontSize: 18, fontWeight: 700, color: T.ink }}>Announcements</h1>
      </div>

      <div style={{ padding: '24px 20px' }}>
        {/* Create Announcement */}
        <div style={{ background: '#fff', padding: 20, borderRadius: 20, border: '1px solid #F3F4F6', marginBottom: 24, boxShadow: '0 4px 12px rgba(0,0,0,0.02)' }}>
          <h2 style={{ margin: '0 0 16px', fontSize: 16, fontWeight: 700, color: T.ink }}>New Announcement</h2>
          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: T.ink2, marginBottom: 8 }}>TITLE</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Water Supply Update"
                required
                style={{ width: '100%', padding: '14px', borderRadius: 12, border: '1px solid #E5E7EB', fontSize: 15, background: '#F9FAFB', boxSizing: 'border-box' }}
              />
            </div>
            <div style={{ marginBottom: 20 }}>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: T.ink2, marginBottom: 8 }}>MESSAGE</label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Type your message to all residents..."
                rows={4}
                required
                style={{ width: '100%', padding: '14px', borderRadius: 12, border: '1px solid #E5E7EB', fontSize: 15, background: '#F9FAFB', boxSizing: 'border-box', resize: 'vertical' }}
              />
            </div>
            <button
              type="submit"
              disabled={loading || !message.trim() || !title.trim()}
              style={{ width: '100%', padding: 16, background: T.purple, color: '#fff', border: 'none', borderRadius: 16, fontSize: 15, fontWeight: 700, cursor: (loading || !message.trim() || !title.trim()) ? 'not-allowed' : 'pointer', opacity: (loading || !message.trim() || !title.trim()) ? 0.7 : 1, boxShadow: '0 8px 20px rgba(168,85,247,0.2)' }}
            >
              {loading ? 'Sending...' : 'Send to All Residents'}
            </button>
          </form>
        </div>

        {/* Past Announcements */}
        <div>
          <h2 style={{ margin: '0 0 16px', fontSize: 16, fontWeight: 700, color: T.ink }}>Past Announcements</h2>
          {announcements.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 20px', background: '#fff', borderRadius: 20, border: '1px dashed #D1D5DB' }}>
              <p style={{ margin: 0, color: T.ink2, fontSize: 14, fontWeight: 600 }}>No announcements yet.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {[...announcements].reverse().map((item) => (
                <div key={item.id} style={{ padding: 16, background: '#fff', borderRadius: 20, border: '1px solid #F3F4F6', boxShadow: '0 2px 8px rgba(0,0,0,0.01)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                    <div style={{ width: 36, height: 36, borderRadius: 12, background: '#F5EEFD', color: T.purple, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.73 21a2 2 0 0 1-3.46 0" /></svg>
                    </div>
                    <div>
                      <h3 style={{ margin: 0, fontSize: 15, fontWeight: 800, color: T.ink }}>{item.title}</h3>
                      <span style={{ fontSize: 11, fontWeight: 600, color: T.ink2 }}>
                        {new Date(item.timestamp).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
                      </span>
                    </div>
                  </div>
                  <p style={{ margin: 0, fontSize: 14, color: T.ink, lineHeight: 1.6, fontWeight: 500 }}>{item.message}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
