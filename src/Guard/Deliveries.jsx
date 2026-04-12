import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabase';
import { addDelivery, updateDeliveryStatus } from '../redux/store';

const Deliveries = () => {
  const deliveries = useSelector((state) => state.deliveries?.list || []);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [showModal, setShowModal] = useState(false);
  const [flatNumber, setFlatNumber] = useState('');
  const [courier, setCourier] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    if (!flatNumber) return;
    setLoading(true);

    const { data, error } = await supabase.from('deliveries').insert({
      flat_number: flatNumber,
      courier: courier || 'Unknown Courier',
      status: 'Waiting',
      timestamp: new Date().toISOString(),
    }).select();

    if (error) {
      console.error('Supabase insert error:', error);
      alert('Failed to save package: ' + error.message);
    } else if (data && data[0]) {
      // Optimistic update — show immediately without waiting for realtime
      dispatch(addDelivery({
        ...data[0],
        flatNumber: data[0].flat_number,
      }));
    }

    setFlatNumber('');
    setCourier('');
    setLoading(false);
    setShowModal(false);
  };

  const markAsTaken = async (id) => {
    dispatch(updateDeliveryStatus({ id, status: 'Taken' }));
    const { error } = await supabase.from('deliveries').update({ status: 'Taken' }).eq('id', id);
    if (error) console.error('Update error:', error);
  };

  return (
    <div style={{ background: '#F9FAFB', minHeight: '100vh', paddingBottom: '40px' }}>
      {/* App Bar */}
      <div style={{ background: '#FFFFFF', padding: '20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #F3F4F6', position: 'sticky', top: 0, zIndex: 10 }}>
        <button onClick={() => navigate('/guard/home')} style={{ background: 'transparent', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', width: '40px', height: '40px', borderRadius: '50%', color: '#374151' }}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>
        </button>
        <h1 style={{ margin: 0, fontSize: '18px', fontWeight: '700', color: '#111827' }}>Packages</h1>
        <button onClick={() => setShowModal(true)} style={{ background: '#EEF2FF', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', width: '40px', height: '40px', borderRadius: '50%', color: '#4F46E5', transition: 'background 0.2s' }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
        </button>
      </div>

      {/* List Container */}
      <div style={{ padding: '24px 20px' }}>
        {deliveries.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 20px' }}>
            <div style={{ width: '64px', height: '64px', borderRadius: '50%', backgroundColor: '#F3F4F6', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
               <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#9CA3AF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" y1="22.08" x2="12" y2="12"></line></svg>
            </div>
            <h3 style={{ margin: '0 0 8px 0', fontSize: '16px', color: '#374151', fontWeight: '600' }}>No packages yet</h3>
            <p style={{ margin: 0, fontSize: '14px', color: '#6B7280' }}>Click the + icon above to log a new delivery.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {deliveries.map(pkg => (
              <div key={pkg.id} style={{ display: 'flex', flexDirection: 'column', padding: '16px', background: '#FFFFFF', borderRadius: '16px', border: '1px solid #F3F4F6', boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                  <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                     <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: pkg.status === 'Waiting' ? '#FFFBEB' : '#ECFDF5', color: pkg.status === 'Waiting' ? '#D97706' : '#059669', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                       <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" y1="22.08" x2="12" y2="12"></line></svg>
                     </div>
                     <div>
                       <h3 style={{ margin: 0, fontSize: '15px', fontWeight: '700', color: '#111827' }}>Flat {pkg.flatNumber}</h3>
                       <p style={{ margin: '2px 0 0 0', fontSize: '13px', color: '#6B7280' }}>{pkg.courier}</p>
                     </div>
                  </div>
                  <div style={{ background: pkg.status === 'Waiting' ? '#FEF3C7' : '#D1FAE5', color: pkg.status === 'Waiting' ? '#B45309' : '#047857', padding: '4px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    {pkg.status}
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '4px', paddingTop: '12px', borderTop: '1px dashed #E5E7EB' }}>
                  <span style={{ fontSize: '12px', color: '#9CA3AF' }}>{new Date(pkg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  
                  {pkg.status === 'Waiting' && (
                    <button onClick={() => markAsTaken(pkg.id)} style={{ padding: '6px 16px', background: '#FFFFFF', color: '#4F46E5', border: '1px solid #4F46E5', borderRadius: '20px', fontSize: '12px', fontWeight: '600', cursor: 'pointer' }}>
                      Mark as Taken
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Package Modal Overlay */}
      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(4px)', zIndex: 50, display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
          <div style={{ width: '100%', maxWidth: '400px', background: '#FFFFFF', borderTopLeftRadius: '24px', borderTopRightRadius: '24px', padding: '24px', boxShadow: '0 -4px 24px rgba(0,0,0,0.1)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h2 style={{ margin: 0, fontSize: '18px', fontWeight: '700', color: '#111827' }}>Log New Package</h2>
              <button type="button" onClick={() => setShowModal(false)} style={{ background: '#F3F4F6', border: 'none', width: '32px', height: '32px', borderRadius: '50%', color: '#4B5563', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
              </button>
            </div>
            
            <form onSubmit={handleAddSubmit}>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#374151', marginBottom: '8px' }}>Flat Number*</label>
                <input 
                  type="text" 
                  value={flatNumber}
                  onChange={(e) => setFlatNumber(e.target.value)}
                  placeholder="e.g. 202"
                  required
                  style={{ width: '100%', padding: '14px 16px', borderRadius: '12px', border: '1px solid #D1D5DB', fontSize: '15px', color: '#111827', background: '#F9FAFB', boxSizing: 'border-box' }}
                />
              </div>
              <div style={{ marginBottom: '24px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#374151', marginBottom: '8px' }}>Courier / Description (Optional)</label>
                <input 
                  type="text" 
                  value={courier}
                  onChange={(e) => setCourier(e.target.value)}
                  placeholder="Amazon, FedEx..."
                  style={{ width: '100%', padding: '14px 16px', borderRadius: '12px', border: '1px solid #D1D5DB', fontSize: '15px', color: '#111827', background: '#F9FAFB', boxSizing: 'border-box' }}
                />
              </div>
              <button type="submit" disabled={loading} style={{ width: '100%', padding: '16px', background: '#4F46E5', color: '#FFFFFF', border: 'none', borderRadius: '14px', fontSize: '15px', fontWeight: '700', cursor: 'pointer', boxShadow: '0 4px 12px rgba(79, 70, 229, 0.2)', opacity: loading ? 0.7 : 1 }}>
                {loading ? 'Saving...' : 'Save Package'}
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default Deliveries;
