import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';

const T = {
  ink:    '#111827',
  ink2:   '#6B7280',
  teal:   '#10B981',
  dark:   '#1F222B',
  font:   '"Inter", -apple-system, sans-serif',
};

const Welcome = () => {
  const navigate = useNavigate();
  const currentUser = useSelector(state => state.users.current);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (currentUser?.role === 'guard' || currentUser?.type === 'guard') {
        navigate('/guard/home');
      } else if (currentUser?.role === 'resident' || currentUser?.type === 'resident') {
        navigate('/resident/home');
      } else if (currentUser?.role === 'admin' || currentUser?.type === 'admin') {
        navigate('/admin/home');
      } else {
        navigate('/');
      }
    }, 2500);
    return () => clearTimeout(timer);
  }, [navigate, currentUser]);

  return (
    <div style={{ minHeight:'100svh', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', fontFamily:T.font }}>
      <div style={{
        width:100, height:100, borderRadius:32, background:T.dark,
        display:'flex', alignItems:'center', justifyContent:'center', marginBottom:32,
        boxShadow:'0 24px 48px rgba(31,34,43,0.15)'
      }}>
        <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{color:'#10B981'}}>
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
        </svg>
      </div>
      <h3 style={{ margin:'0 0 8px', fontSize:28, fontWeight:800, color:T.ink, letterSpacing:-0.5 }}>
        WatchIn <span style={{ color:T.teal }}>Pro</span>
      </h3>
      <p style={{ margin:0, fontSize:15, color:T.ink2, fontWeight:500 }}>Smart Home Security</p>
    </div>
  );
}

export default Welcome;