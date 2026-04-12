import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabase';
import { addServiceRequest } from '../redux/store';

const T = {
  ink: '#1B1E28',
  ink2: '#8A8E9B',
  teal: '#10B981',
  orange: '#F59E0B',
  purple: '#A855F7',
  bg: '#F7F8F9',
  font: '"Inter", -apple-system, sans-serif',
};

const CATEGORIES = ['Plumbing', 'Electrical', 'Cleaning', 'Carpentry', 'Other'];

export default function ServiceRequest() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const currentUser = useSelector(state => state.users.current);
  const requests = useSelector(state => state.serviceRequests?.list || [])
    .filter(r => r.resident_id === currentUser?.id);

  const [category, setCategory] = useState(CATEGORIES[0]);
  const [description, setDescription] = useState('');
  const [preferredTime, setPreferredTime] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!category || !description) return;

    setLoading(true);
    const { data, error } = await supabase.from('service_requests').insert({
      resident_id: currentUser?.id,
      category,
      description,
      preferred_time: preferredTime,
      status: 'open'
    }).select();

    if (error) {
      console.error('Error creating service request:', error);
      alert('Failed to submit request');
    } else if (data && data[0]) {
      dispatch(addServiceRequest(data[0]));
      setDescription('');
      setPreferredTime('');
      alert('Request submitted successfully!');
    }
    setLoading(false);
  };

  return (
    <div style={{ minHeight: '100vh', background: T.bg, fontFamily: T.font, paddingBottom: 40 }}>
      {/* Header */}
      <div style={{ padding: '24px 20px', background: '#fff', display: 'flex', alignItems: 'center', borderBottom: '1px solid #F3F4F6', position: 'sticky', top: 0, zIndex: 10 }}>
        <button onClick={() => navigate('/resident/home')} style={{ background: 'transparent', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', color: T.ink }}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>
        </button>
        <h1 style={{ margin: '0 0 0 16px', fontSize: 20, fontWeight: 800, color: T.ink }}>Service Request</h1>
      </div>

      <div style={{ padding: '24px 20px' }}>
        {/* Form */}
        <div style={{ background: '#fff', padding: 24, borderRadius: 24, boxShadow: '0 10px 25px rgba(0,0,0,0.03)', marginBottom: 32 }}>
          <h2 style={{ margin: '0 0 20px', fontSize: 17, fontWeight: 800, color: T.ink }}>New Request</h2>
          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: T.ink2, marginBottom: 8 }}>CATEGORY</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                {CATEGORIES.map(cat => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    style={{
                      padding: '10px 18px', borderRadius: 12, border: 'none', fontSize: 13, fontWeight: 700,
                      background: category === cat ? T.ink : '#F3F4F6',
                      color: category === cat ? '#fff' : T.ink2,
                      cursor: 'pointer', transition: 'all 0.2s'
                    }}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: T.ink2, marginBottom: 8 }}>DESCRIPTION</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Briefly describe the issue..."
                required
                rows={3}
                style={{ width: '100%', padding: '14px 16px', borderRadius: 14, border: '1px solid #E5E7EB', fontSize: 15, background: '#F9FAFB', boxSizing: 'border-box', resize: 'none' }}
              />
            </div>
            <div style={{ marginBottom: 24 }}>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: T.ink2, marginBottom: 8 }}>PREFERRED TIME (OPTIONAL)</label>
              <input
                type="text"
                value={preferredTime}
                onChange={(e) => setPreferredTime(e.target.value)}
                placeholder="e.g., Saturday morning"
                style={{ width: '100%', padding: '14px 16px', borderRadius: 14, border: '1px solid #E5E7EB', fontSize: 15, background: '#F9FAFB', boxSizing: 'border-box' }}
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              style={{ width: '100%', padding: 16, background: T.ink, color: '#fff', border: 'none', borderRadius: 18, fontSize: 16, fontWeight: 800, cursor: loading ? 'not-allowed' : 'pointer', boxShadow: '0 8px 20px rgba(27,30,40,0.2)' }}
            >
              {loading ? 'Submitting...' : 'Submit Request'}
            </button>
          </form>
        </div>

        {/* List of Requests */}
        <div>
          <h2 style={{ margin: '0 0 16px', fontSize: 17, fontWeight: 800, color: T.ink }}>My Requests</h2>
          {requests.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 20px', background: '#fff', borderRadius: 24, border: '1px dashed #D1D5DB' }}>
              <p style={{ margin: 0, color: T.ink2, fontSize: 14, fontWeight: 600 }}>No requests yet.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {requests.map((item) => (
                <div key={item.id} style={{ padding: 20, background: '#fff', borderRadius: 24, border: '1px solid #F3F4F6', boxShadow: '0 4px 12px rgba(0,0,0,0.02)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                    <div>
                      <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: T.ink }}>{item.category}</h3>
                      <p style={{ margin: '4px 0 0', fontSize: 13, color: T.ink2, fontWeight: 600 }}>Requested on {new Date(item.created_at).toLocaleDateString()}</p>
                    </div>
                    <span style={{
                      fontSize: 11, fontWeight: 700, color: '#fff', padding: '4px 10px', borderRadius: 20,
                      background: item.status === 'open' ? T.orange : (item.status === 'completed' ? T.teal : T.ink2)
                    }}>
                      {item.status.toUpperCase()}
                    </span>
                  </div>
                  <p style={{ margin: '12px 0 0', fontSize: 14, color: '#374151', lineHeight: 1.5, background: '#F9FAFB', padding: 12, borderRadius: 12 }}>{item.description}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
