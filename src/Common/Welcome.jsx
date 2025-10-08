
import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';

import './Welcome.css'


const Welcome = () => {
  const navigate = useNavigate();
  const currentUser = useSelector(state => state.users.current);
  useEffect(() => {
    const timer = setTimeout(() => {
      if (currentUser?.type === 'guard') {
        navigate('/guard/home');
      } else if (currentUser?.type === 'resident') {
        navigate('/resident/home');
      } else if (currentUser?.type === 'admin') {
        navigate('/admin/home');
      } else {
        navigate('/');
      }
    }, 2000);
    return () => clearTimeout(timer);
  }, [navigate, currentUser]);
  return (
    <div className='welceome_main'>
      <img src="/images/logo/logo_line.png" alt="logo" className="login_logo" />
      <div className="welcome_content">
        <h3>Welcome <span>Back!</span></h3>
      </div>
    </div>
  );
}

export default Welcome