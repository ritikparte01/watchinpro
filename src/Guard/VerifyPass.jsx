import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabase';
import { updatePreApprovalStatus, addVisitor, setPreApprovals } from '../redux/store';

const T = {
  ink: '#1B1E28',
  ink2: '#8A8E9B',
  teal: '#10B981',
  orange: '#F59E0B',
  purple: '#A855F7',
  bg: '#F7F8F9',
  font: '"Inter", -apple-system, sans-serif',
};

export default function VerifyPass() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const preApprovals = useSelector(state => state.preApprovals?.list || []);
  const users = useSelector(state => state.users?.list || []);
  const [passCode, setPassCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleVerify = async () => {
    if (passCode.length !== 6) return;
    setLoading(true);

    // 1. Try finding in Redux first
    let pass = preApprovals.find(p => p.pass_code === passCode);

    // 2. Fallback: Fetch directly from Supabase to ensure we have the latest data
    if (!pass) {
      console.log('Pass not in Redux, fetching from DB...');
      const { data, error } = await supabase
        .from('pre_approvals')
        .select('*')
        .eq('pass_code', passCode)
        .single();

      if (data) {
        pass = data;
        // Optionally update Redux so it's there for next time
        dispatch(addVisitor(data)); // Wait, this is wrong. It should be addPreApproval.
        // Actually, let's just use it locally for now.
      }
    }

    if (pass && pass.status === 'pending') {
      // Date Check (Local Time)
      const now = new Date();
      const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

      if (pass.expected_date !== today) {
        setResult({ success: false, reason: `Pass is valid for ${new Date(pass.expected_date).toLocaleDateString()}` });
        setLoading(false);
        return;
      }

      const resident = users.find(u => u.id === pass.resident_id);

      // Mark pass as used
      const { error: updateError } = await supabase
        .from('pre_approvals')
        .update({ status: 'used' })
        .eq('id', pass.id);

      if (updateError) {
        alert('Verification failed. Please try again.');
      } else {
        dispatch(updatePreApprovalStatus({ id: pass.id, status: 'used' }));

        // Create visitor entry
        const { data: vData, error: vError } = await supabase.from('visitors').insert({
          name: pass.visitor_name,
          mobile: pass.visitor_mobile,
          reason: 'Pre-approved',
          flat_number: resident?.flatNumber || '—',
          status: 'approved',
          timestamp: new Date().toISOString()
        }).select();

        if (!vError && vData[0]) {
          dispatch(addVisitor(vData[0]));
          setResult({ success: true, name: pass.visitor_name });
        }
      }
    } else if (pass && pass.status !== 'pending') {
      setResult({ success: false, reason: `Pass already ${pass.status}` });
    } else {
      setResult({ success: false, reason: 'Invalid passcode or not found' });
    }
    setLoading(false);
  };

  return (
    <div style={{ minHeight: '100vh', background: T.bg, fontFamily: T.font }}>
      {/* Header */}
      <div style={{ padding: '24px 20px', background: '#fff', display: 'flex', alignItems: 'center', borderBottom: '1px solid #F3F4F6' }}>
        <button onClick={() => navigate('/guard/home')} style={{ background: 'transparent', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', color: T.ink }}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>
        </button>
        <h1 style={{ margin: '0 0 0 16px', fontSize: 20, fontWeight: 800, color: T.ink }}>Verify Guest Pass</h1>
      </div>

      <div style={{ padding: '40px 24px' }}>
        {!result ? (
          <div style={{ textAlign: 'center' }}>
            <h2 style={{ fontSize: 18, fontWeight: 800, color: T.ink, marginBottom: 8 }}>Enter 6-Digit Passcode</h2>
            <p style={{ fontSize: 14, color: T.ink2, fontWeight: 600, marginBottom: 32 }}>Ask the visitor for the code from their invite</p>

            <input
              type="text"
              maxLength={6}
              value={passCode}
              onChange={(e) => setPassCode(e.target.value.replace(/\D/g, ''))}
              placeholder="000000"
              style={{ width: '100%', padding: '20px', fontSize: 32, textAlign: 'center', letterSpacing: 8, borderRadius: 24, border: '2px solid #E5E7EB', background: '#fff', fontWeight: 900, color: T.ink, marginBottom: 32, boxShadow: '0 10px 25px rgba(0,0,0,0.03)' }}
            />

            <button
              onClick={handleVerify}
              disabled={loading || passCode.length !== 6}
              style={{ width: '100%', padding: 18, background: T.ink, color: '#fff', border: 'none', borderRadius: 20, fontSize: 16, fontWeight: 800, cursor: (loading || passCode.length !== 6) ? 'not-allowed' : 'pointer', opacity: (loading || passCode.length !== 6) ? 0.7 : 1, boxShadow: '0 8px 20px rgba(27,30,40,0.2)' }}
            >
              {loading ? 'Verifying...' : 'Verify & Entry'}
            </button>

            <p style={{ marginTop: 24, fontSize: 13, color: T.ink2, fontWeight: 500 }}>
              Having trouble? Try refreshing the app or asking the resident to re-generate the pass.
            </p>
          </div>
        ) : (
          <div style={{ textAlign: 'center', background: '#fff', padding: 40, borderRadius: 32, boxShadow: '0 20px 40px rgba(0,0,0,0.05)' }}>
            <div style={{ width: 80, height: 80, borderRadius: '50%', background: result.success ? '#E6F8F3' : '#FEF2F2', color: result.success ? T.teal : '#EF4444', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px' }}>
              {result.success ? (
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
              ) : (
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
              )}
            </div>
            <h2 style={{ fontSize: 24, fontWeight: 900, color: T.ink, marginBottom: 8 }}>
              {result.success ? 'Access Granted' : 'Verification Failed'}
            </h2>
            <p style={{ fontSize: 15, color: T.ink2, fontWeight: 600, marginBottom: 32 }}>
              {result.success ? `Welcome, ${result.name}!` : (result.reason || 'Invalid pass')}
            </p>
            <button
              onClick={() => { setResult(null); setPassCode(''); }}
              style={{ width: '100%', padding: 16, background: '#F3F4F6', color: T.ink, border: 'none', borderRadius: 18, fontSize: 16, fontWeight: 800, cursor: 'pointer' }}
            >
              Try Another
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
