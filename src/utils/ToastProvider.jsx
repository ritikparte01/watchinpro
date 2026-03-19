import React, { createContext, useContext, useState, useCallback } from 'react';

const ToastContext = createContext(null);

export const useToast = () => useContext(ToastContext);

const ICONS = {
  info:    { bg: '#EEF2FF', border: '#C7D2FE', color: '#4338CA', icon: '🔔' },
  success: { bg: '#ECFDF5', border: '#A7F3D0', color: '#065F46', icon: '✅' },
  error:   { bg: '#FEF2F2', border: '#FECACA', color: '#991B1B', icon: '❌' },
  package: { bg: '#F5F3FF', border: '#DDD6FE', color: '#5B21B6', icon: '📦' },
};

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((title, message, type = 'info') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, title, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 5000);
  }, []);

  const dismiss = (id) => setToasts(prev => prev.filter(t => t.id !== id));

  return (
    <ToastContext.Provider value={showToast}>
      {children}
      {/* Toast Container */}
      <div style={{
        position: 'fixed', top: '16px', right: '16px',
        zIndex: 9999, display: 'flex', flexDirection: 'column', gap: '10px',
        pointerEvents: 'none', maxWidth: '320px', width: '90vw',
      }}>
        {toasts.map(toast => {
          const style = ICONS[toast.type] || ICONS.info;
          return (
            <div key={toast.id} style={{
              background: style.bg, border: `1px solid ${style.border}`,
              borderRadius: '16px', padding: '14px 16px',
              boxShadow: '0 8px 24px rgba(0,0,0,0.1)',
              display: 'flex', gap: '12px', alignItems: 'flex-start',
              pointerEvents: 'all',
              animation: 'slideIn 0.25s ease',
            }}>
              <span style={{ fontSize: '20px', lineHeight: 1 }}>{style.icon}</span>
              <div style={{ flex: 1 }}>
                <p style={{ margin: '0 0 2px', fontSize: '14px', fontWeight: '700', color: style.color }}>{toast.title}</p>
                <p style={{ margin: 0, fontSize: '13px', color: '#374151', lineHeight: 1.4 }}>{toast.message}</p>
              </div>
              <button onClick={() => dismiss(toast.id)} style={{
                background: 'transparent', border: 'none', cursor: 'pointer',
                color: '#9CA3AF', fontSize: '18px', lineHeight: 1, padding: 0, marginTop: '2px'
              }}>×</button>
            </div>
          );
        })}
      </div>
      <style>{`@keyframes slideIn { from { opacity:0; transform:translateY(-12px); } to { opacity:1; transform:translateY(0); } }`}</style>
    </ToastContext.Provider>
  );
};
