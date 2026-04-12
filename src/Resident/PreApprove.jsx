import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabase';
import { addPreApproval } from '../redux/store';

const T = {
  ink: '#1B1E28',
  ink2: '#8A8E9B',
  teal: '#10B981',
  orange: '#F59E0B',
  purple: '#A855F7',
  bg: '#F7F8F9',
  font: '"Inter", -apple-system, sans-serif',
};

export default function PreApprove() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const currentUser = useSelector(state => state.users.current);
  const preApprovals = useSelector(state => state.preApprovals?.list || [])
    .filter(p => p.resident_id === currentUser?.id);

  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(false);

  const generatePassCode = () => {
    return Math.floor(100000 + Math.random() * 900000).toString();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !mobile || !date) return;

    setLoading(true);
    const passCode = generatePassCode();

    const { data, error } = await supabase.from('pre_approvals').insert({
      resident_id: currentUser?.id,
      visitor_name: name,
      visitor_mobile: mobile,
      expected_date: date,
      pass_code: passCode,
      status: 'pending'
    }).select();

    if (error) {
      console.error('Error creating pre-approval:', error);
      alert('Failed to create pre-approval');
    } else if (data && data[0]) {
      dispatch(addPreApproval(data[0]));
      setName('');
      setMobile('');
      alert(`Pre-approval created! Passcode: ${passCode}`);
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
        <h1 style={{ margin: '0 0 0 16px', fontSize: 20, fontWeight: 800, color: T.ink }}>Pre-Approve Guest</h1>
      </div>

      <div style={{ padding: '24px 20px' }}>
        {/* Form */}
        <div style={{ background: '#fff', padding: 24, borderRadius: 24, boxShadow: '0 10px 25px rgba(0,0,0,0.03)', marginBottom: 32 }}>
          <h2 style={{ margin: '0 0 20px', fontSize: 17, fontWeight: 800, color: T.ink }}>Guest Details</h2>
          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: T.ink2, marginBottom: 8 }}>NAME</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter guest name"
                required
                style={{ width: '100%', padding: '14px 16px', borderRadius: 14, border: '1px solid #E5E7EB', fontSize: 15, background: '#F9FAFB', boxSizing: 'border-box' }}
              />
            </div>
            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: T.ink2, marginBottom: 8 }}>MOBILE NUMBER</label>
              <input
                type="tel"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                placeholder="Enter mobile number"
                required
                style={{ width: '100%', padding: '14px 16px', borderRadius: 14, border: '1px solid #E5E7EB', fontSize: 15, background: '#F9FAFB', boxSizing: 'border-box' }}
              />
            </div>
            <div style={{ marginBottom: 24 }}>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: T.ink2, marginBottom: 8 }}>EXPECTED DATE</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                style={{ width: '100%', padding: '14px 16px', borderRadius: 14, border: '1px solid #E5E7EB', fontSize: 15, background: '#F9FAFB', boxSizing: 'border-box' }}
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              style={{ width: '100%', padding: 16, background: T.ink, color: '#fff', border: 'none', borderRadius: 18, fontSize: 16, fontWeight: 800, cursor: loading ? 'not-allowed' : 'pointer', boxShadow: '0 8px 20px rgba(27,30,40,0.2)' }}
            >
              {loading ? 'Generating...' : 'Generate Passcode'}
            </button>
          </form>
        </div>

        {/* List of Active Pre-approvals */}
        <div>
          <h2 style={{ margin: '0 0 16px', fontSize: 17, fontWeight: 800, color: T.ink }}>Active Passes</h2>
          {preApprovals.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 20px', background: '#fff', borderRadius: 24, border: '1px dashed #D1D5DB' }}>
              <p style={{ margin: 0, color: T.ink2, fontSize: 14, fontWeight: 600 }}>No active pre-approvals.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {preApprovals.map((item) => (
                <div key={item.id} style={{ padding: 20, background: '#fff', borderRadius: 24, border: '1px solid #F3F4F6', boxShadow: '0 4px 12px rgba(0,0,0,0.02)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                      <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: T.ink }}>{item.visitor_name}</h3>
                      <span style={{ fontSize: 11, fontWeight: 700, color: '#fff', padding: '2px 8px', borderRadius: 20, background: item.status === 'pending' ? T.teal : (item.status === 'used' ? T.orange : T.ink2) }}>
                        {item.status.toUpperCase()}
                      </span>
                    </div>
                    <p style={{ margin: 0, fontSize: 13, color: T.ink2, fontWeight: 600 }}>{item.visitor_mobile} &bull; {new Date(item.expected_date).toLocaleDateString()}</p>
                  </div>
                  <div style={{ background: '#F5EEFD', padding: '12px 16px', borderRadius: 16, textAlign: 'center' }}>
                    <span style={{ display: 'block', fontSize: 10, fontWeight: 800, color: T.purple, marginBottom: 2 }}>PASS CODE</span>
                    <span style={{ fontSize: 18, fontWeight: 900, color: T.purple, letterSpacing: 1 }}>{item.pass_code}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
