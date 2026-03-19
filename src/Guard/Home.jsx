import React, { useState, useEffect } from "react";
import logo from "../../public/images/logo/logo_line.png";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { supabase } from "../supabase";

const LogItem = ({ visitor }) => {
  // Try to parse number from '10 mins' or '20s'
  const estTimeStr = visitor.estTime ? visitor.estTime.toString().toLowerCase() : "";
  const parsedValue = parseInt(estTimeStr, 10) || 20; // default 20

  // By default if someone types "20s" it will be exactly 20 seconds
  // If they type "20" or "20m" we could treat it as minutes, but for demo we will treat raw numbers as seconds or minutes?
  // User request: "in user enters 20s it should count in revers"
  // Let's check if 's' is included and 'm' is not. If yes, it's seconds. Otherwise treat as minutes by default
  const isSeconds = estTimeStr.includes('s') && !estTimeStr.includes('m');
  const totalSeconds = isSeconds ? parsedValue : parsedValue * 60;

  const [timeLeft, setTimeLeft] = useState(0);

  useEffect(() => {
    // calculate remaining time based on visitor timestamp and total duration
    const calculateTimeLeft = () => {
      const elapsedSeconds = Math.floor((new Date() - new Date(visitor.timestamp)) / 1000);
      const remaining = totalSeconds - elapsedSeconds;
      return remaining > 0 ? remaining : 0;
    };

    // Set immediately
    setTimeLeft(calculateTimeLeft());

    // Update every second
    const timerId = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);

    return () => clearInterval(timerId);
  }, [visitor.timestamp, totalSeconds]);

  const progressPercent = totalSeconds > 0
    ? ((totalSeconds - timeLeft) / totalSeconds) * 100
    : 100;

  const dot1Active = progressPercent >= 0;
  const dot2Active = progressPercent >= 33;
  const dot3Active = progressPercent >= 66;
  const dot4Active = progressPercent >= 100;

  return (
    <div className="log_card" style={{ background: '#ffffff', borderRadius: '16px', padding: '20px', boxShadow: '0px 4px 16px rgba(0, 0, 0, 0.05)', border: '1px solid #f0f0f0', display: 'flex', flexDirection: 'column', gap: '24px', marginBottom: '16px' }}>
      <div className="log_header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div className="log_icon_text" style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
          <div className="log_icon" style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: '#E0EEFF', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            {visitor.photo ? (
              <img src={visitor.photo} alt={visitor.name} style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
            ) : (
              <svg width="22" height="22" viewBox="0 0 24 24" fill="#3B82F6">
                <path d="M19,2H5A3,3,0,0,0,2,5V19a3,3,0,0,0,3,3H19a3,3,0,0,0,3-3V5A3,3,0,0,0,19,2ZM10,4h4V7.13l-1.45-1a1,1,0,0,0-1.1,0L10,7.13ZM20,19a1,1,0,0,1-1,1H5a1,1,0,0,1-1-1V5A1,1,0,0,1,5,4H8V9a1,1,0,0,0,.53.88,1,1,0,0,0,1-.05L12,8.2l2.45,1.63A1,1,0,0,0,16,9V4h3a1,1,0,0,1,1,1Z" />
              </svg>
            )}
          </div>
          <div style={{ wordBreak: 'break-word', paddingRight: '10px' }}>
            <h4 style={{ margin: 0, fontSize: '15px', fontWeight: 'bold', color: '#111827' }}>Flat No. {visitor.flatNumber || "N/A"}</h4>
            <span style={{ fontSize: '13px', color: '#9CA3AF', fontWeight: '500' }}>{visitor.name || "Unknown"}</span>
          </div>
        </div>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="#6B7280" style={{ cursor: 'pointer', flexShrink: 0 }}><path d="M12,7a2,2,0,1,0-2-2A2,2,0,0,0,12,7Zm0,10a2,2,0,1,0,2,2A2,2,0,0,0,12,17Zm0-7a2,2,0,1,0,2,2A2,2,0,0,0,12,10Z" /></svg>
      </div>

      <div className="log_timeline" style={{ position: 'relative', marginTop: '10px', marginBottom: '10px' }}>
        <div className="timeline_track" style={{ height: '3px', background: '#F3F4F6', position: 'absolute', top: '6px', left: '6px', right: '6px', zIndex: 0 }}></div>
        <div
          className="timeline_progress"
          style={{
            height: '3px',
            background: '#3B82F6',
            position: 'absolute',
            top: '6px',
            left: '6px',
            width: `calc(${progressPercent}% - 6px)`,
            transition: 'width 1s linear',
            zIndex: 1
          }}
        ></div>

        <div style={{ display: 'flex', justifyContent: 'space-between', position: 'relative', zIndex: 2 }}>
          <div style={{ width: '15px', height: '15px', borderRadius: '50%', background: dot1Active ? '#3B82F6' : '#D1D5DB', border: '3px solid white', boxShadow: `0 0 0 1px ${dot1Active ? '#3B82F6' : '#D1D5DB'}`, transition: 'all 0.3s' }}></div>
          <div style={{ width: '15px', height: '15px', borderRadius: '50%', background: dot2Active ? '#3B82F6' : '#D1D5DB', border: '3px solid white', boxShadow: `0 0 0 1px ${dot2Active ? '#3B82F6' : '#D1D5DB'}`, transition: 'all 0.3s' }}></div>
          <div style={{ width: '15px', height: '15px', borderRadius: '50%', background: dot3Active ? '#3B82F6' : '#D1D5DB', border: '3px solid white', boxShadow: `0 0 0 1px ${dot3Active ? '#3B82F6' : '#D1D5DB'}`, transition: 'all 0.3s' }}></div>
          <div style={{ width: '15px', height: '15px', borderRadius: '50%', background: dot4Active ? '#3B82F6' : '#D1D5DB', border: '3px solid white', boxShadow: `0 0 0 1px ${dot4Active ? '#3B82F6' : '#D1D5DB'}`, transition: 'all 0.3s' }}></div>
        </div>
      </div>

      <div style={{ textAlign: 'center', marginTop: '-15px', marginBottom: '5px' }}>
        <span style={{ fontSize: '12px', fontWeight: 'bold', color: timeLeft === 0 ? '#10B981' : '#F59E0B' }}>
          {timeLeft > 0 ? `${Math.floor(timeLeft / 60) > 0 ? `${Math.floor(timeLeft / 60)}m ` : ''}${timeLeft % 60}s remaining` : 'Time Up!'}
        </span>
      </div>

      <div className="log_footer" style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}>
        <div>
          <span style={{ color: '#9CA3AF', display: 'block', marginBottom: '6px', fontWeight: '500' }}>From</span>
          <strong style={{ display: 'block', color: '#111827', fontSize: '15px' }}>{visitor.from || "Delivery"}</strong>
        </div>
        <div style={{ textAlign: 'right' }}>
          <span style={{ color: '#9CA3AF', display: 'block', marginBottom: '6px', fontWeight: '500' }}>Reason</span>
          <strong style={{ display: 'block', color: '#111827', fontSize: '15px' }}>{visitor.reason || "N/A"}</strong>
        </div>
      </div>
    </div>
  );
};

const PendingItem = ({ visitor }) => {
  return (
    <div style={{ display: 'flex', alignItems: 'center', padding: '12px 16px', background: '#FFFFFF', borderRadius: '16px', border: '1px solid #F3F4F6', boxShadow: '0 1px 3px rgba(0,0,0,0.02)', marginBottom: '10px' }}>
      <div style={{ flex: 1, display: 'flex', gap: '12px', alignItems: 'center' }}>
        <div style={{ width: '38px', height: '38px', borderRadius: '50%', backgroundColor: '#FFFBEB', color: '#D97706', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px', fontWeight: '600' }}>
           {visitor.name ? visitor.name.charAt(0).toUpperCase() : '?'}
        </div>
        <div>
          <p style={{ margin: 0, fontSize: '14px', fontWeight: '600', color: '#111827' }}>{visitor.name || "Unknown"}</p>
          <span style={{ fontSize: '12px', color: '#6B7280' }}>Flat {visitor.flatNumber || "N/A"}</span>
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: '#FFFBEB', padding: '4px 8px', borderRadius: '20px' }}>
        <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#F59E0B' }} className="animate-pulse"></span>
        <span style={{ fontSize: '11px', color: '#B45309', fontWeight: '600' }}>Waiting</span>
      </div>
    </div>
  );
};

const RejectedItem = ({ visitor }) => {
  return (
    <div style={{ display: 'flex', alignItems: 'center', padding: '12px 16px', background: '#FFFFFF', borderRadius: '16px', border: '1px solid #F3F4F6', boxShadow: '0 1px 3px rgba(0,0,0,0.02)', marginBottom: '10px', opacity: 0.8 }}>
      <div style={{ flex: 1, display: 'flex', gap: '12px', alignItems: 'center' }}>
        <div style={{ width: '38px', height: '38px', borderRadius: '50%', backgroundColor: '#FEF2F2', color: '#DC2626', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px', fontWeight: '600' }}>
           {visitor.name ? visitor.name.charAt(0).toUpperCase() : '?'}
        </div>
        <div>
          <p style={{ margin: 0, fontSize: '14px', fontWeight: '600', color: '#374151' }}>{visitor.name || "Unknown"}</p>
          <span style={{ fontSize: '12px', color: '#9CA3AF', textDecoration: 'line-through' }}>Flat {visitor.flatNumber || "N/A"}</span>
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', background: '#FEF2F2', padding: '4px 8px', borderRadius: '20px' }}>
        <span style={{ fontSize: '11px', color: '#B91C1C', fontWeight: '600' }}>Rejected</span>
      </div>
    </div>
  );
};

const Home = () => {
  const currentUser = useSelector((state) => state.users.current);
  const visitors = useSelector((state) => state.visitors?.list || []);
  const navigate = useNavigate();

  const [showAnnounceModal, setShowAnnounceModal] = useState(false);
  const [announceTitle, setAnnounceTitle] = useState('');
  const [announceMsg, setAnnounceMsg] = useState('');
  const [announceLoading, setAnnounceLoading] = useState(false);

  const handleAnnounce = async (e) => {
    e.preventDefault();
    if (!announceTitle || !announceMsg) return;
    setAnnounceLoading(true);
    await supabase.from('announcements').insert({
      title: announceTitle,
      message: announceMsg,
      created_by: currentUser?.name || 'Guard',
    });
    setAnnounceTitle('');
    setAnnounceMsg('');
    setAnnounceLoading(false);
    setShowAnnounceModal(false);
  };

  const pendingVisitors = visitors.filter(v => v.status === 'pending');
  const rejectedVisitors = visitors.filter(v => v.status === 'rejected');
  const activeVisitors = visitors.filter(v => v.status !== 'pending' && v.status !== 'rejected');

  return (
    <div>
      <nav class="relative bg-white-800/50 after:pointer-events-none after:absolute after:inset-x-0 after:bottom-0 after:h-px after:bg-white/10 shadow-sm">
        <div class="mx-auto max-w-7xl px-2 sm:px-6 lg:px-8">
          <div class="relative flex h-16 items-center justify-between">
            <div class="absolute inset-y-0 left-0 flex items-center sm:hidden">
              <el-dropdown class="relative ml-3">
                <button onClick={() => navigate('/profile')} class="relative flex rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500">
                  <span class="absolute -inset-1.5"></span>
                  <span class="sr-only">Open user menu</span>
                  <img
                    src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80"
                    alt=""
                    class="size-8 rounded-full bg-gray-800 outline -outline-offset-1 outline-white/10"
                  />
                </button>

                <el-menu
                  anchor="bottom end"
                  popover
                  class="w-48 origin-top-right rounded-md bg-gray-800 py-1 outline -outline-offset-1 outline-white/10 transition transition-discrete [--anchor-gap:--spacing(2)] data-closed:scale-95 data-closed:transform data-closed:opacity-0 data-enter:duration-100 data-enter:ease-out data-leave:duration-75 data-leave:ease-in"
                >
                  <a

                    style={{ cursor: 'pointer' }}
                    class="block px-4 py-2 text-sm text-gray-300 focus:bg-white/5 focus:outline-hidden"
                  >
                    Your profile
                  </a>
                  <a
                    href="#"
                    class="block px-4 py-2 text-sm text-gray-300 focus:bg-white/5 focus:outline-hidden"
                  >
                    Settings
                  </a>
                  <a
                    href="#"
                    class="block px-4 py-2 text-sm text-gray-300 focus:bg-white/5 focus:outline-hidden"
                  >
                    Sign out
                  </a>
                </el-menu>
              </el-dropdown>
            </div>
            <div class="flex flex-1 items-center justify-center sm:items-stretch sm:justify-start">
              <div class="flex shrink-0 items-center">
                <img src={logo} alt="Your Company" class="h-8 w-auto" />
              </div>
              <div class="hidden sm:ml-6 sm:block">
                <div class="flex space-x-4">
                  <a
                    href="#"
                    aria-current="page"
                    class="rounded-md bg-gray-950/50 px-3 py-2 text-sm font-medium text-white"
                  >
                    Dashboard
                  </a>
                  <a
                    href="#"
                    class="rounded-md px-3 py-2 text-sm font-medium text-gray-300 hover:bg-white/5 hover:text-white"
                  >
                    Team
                  </a>
                  <a
                    href="#"
                    class="rounded-md px-3 py-2 text-sm font-medium text-gray-300 hover:bg-white/5 hover:text-white"
                  >
                    Projects
                  </a>
                  <a
                    href="#"
                    class="rounded-md px-3 py-2 text-sm font-medium text-gray-300 hover:bg-white/5 hover:text-white"
                  >
                    Calendar
                  </a>
                </div>
              </div>
            </div>
            <div class="absolute inset-y-0 right-0 flex items-center pr-2 sm:static sm:inset-auto sm:ml-6 sm:pr-0">
              <button
                type="button"
                class="relative rounded-full p-1 text-gray-400 hover:text-white focus:outline-2 focus:outline-offset-2 focus:outline-indigo-500"
              >
                <span class="absolute -inset-1.5"></span>
                <span class="sr-only">View notifications</span>
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.5"
                  data-slot="icon"
                  aria-hidden="true"
                  class="size-6"
                >
                  <path
                    d="M14.857 17.082a23.848 23.848 0 0 0 5.454-1.31A8.967 8.967 0 0 1 18 9.75V9A6 6 0 0 0 6 9v.75a8.967 8.967 0 0 1-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 0 1-5.714 0m5.714 0a3 3 0 1 1-5.714 0"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>
              </button>
            </div>
          </div>
        </div>

        <el-disclosure id="mobile-menu" hidden class="block sm:hidden">
          <div class="space-y-1 px-2 pt-2 pb-3">
            <a
              href="#"
              aria-current="page"
              class="block rounded-md bg-gray-950/50 px-3 py-2 text-base font-medium text-white"
            >
              Dashboard
            </a>
            <a
              href="#"
              class="block rounded-md px-3 py-2 text-base font-medium text-gray-300 hover:bg-white/5 hover:text-white"
            >
              Team
            </a>
            <a
              href="#"
              class="block rounded-md px-3 py-2 text-base font-medium text-gray-300 hover:bg-white/5 hover:text-white"
            >
              Projects
            </a>
            <a
              href="#"
              class="block rounded-md px-3 py-2 text-base font-medium text-gray-300 hover:bg-white/5 hover:text-white"
            >
              Calendar
            </a>
          </div>
        </el-disclosure>
      </nav>

      <div style={{ padding: '32px 20px 24px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
        <h2 style={{ margin: '0 0 4px 0', fontSize: '22px', fontWeight: '700', color: '#111827', letterSpacing: '-0.01em' }}>{currentUser?.name || "Unknown User"}</h2>
        <p style={{ margin: '0 0 12px 0', fontSize: '14px', color: '#6B7280', fontWeight: '500' }}>{currentUser?.mobile || "N/A"}</p>
        <span style={{ display: 'inline-block', padding: '4px 12px', background: '#F3F4F6', color: '#4B5563', borderRadius: '20px', fontSize: '11px', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
          {currentUser?.type || "Role"}
        </span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px', padding: '0 20px', marginBottom: '36px' }}>
        {/* Button 1 */}
        <div onClick={() => navigate("/guard/add-visitor")} style={{ cursor: "pointer", display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: '#FFFFFF', borderRadius: '24px', padding: '24px 16px', border: '1px solid #F3F4F6', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: '#EEF2FF', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '12px' }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#4F46E5" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
          </div>
          <p style={{ margin: 0, fontSize: '13px', fontWeight: '600', color: '#374151' }}>Add Visitor</p>
        </div>
        
        {/* Button 2 - Announce */}
        <div onClick={() => setShowAnnounceModal(true)} style={{ cursor: "pointer", display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: '#FFFFFF', borderRadius: '24px', padding: '24px 16px', border: '1px solid #F3F4F6', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: '#FDF4FF', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '12px' }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#9333EA" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M22 17H2a3 3 0 0 0 3-3V9a7 7 0 0 1 14 0v5a3 3 0 0 0 3 3zm-8.27 4a2 2 0 0 1-3.46 0"></path></svg>
          </div>
          <p style={{ margin: 0, fontSize: '13px', fontWeight: '600', color: '#374151' }}>Announce</p>
        </div>

        {/* Button 3 */}
        <div onClick={() => navigate("/guard/deliveries")} style={{ cursor: "pointer", display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: '#FFFFFF', borderRadius: '24px', padding: '24px 16px', border: '1px solid #F3F4F6', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: '#F5F3FF', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '12px' }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#7C3AED" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" y1="22.08" x2="12" y2="12"></line></svg>
          </div>
          <p style={{ margin: 0, fontSize: '13px', fontWeight: '600', color: '#374151' }}>Deliveries</p>
        </div>

        {/* Button 4 */}
        <div style={{ cursor: "pointer", display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: '#FFFFFF', borderRadius: '24px', padding: '24px 16px', border: '1px solid #F3F4F6', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: '#FEF2F2', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '12px' }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#DC2626" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c-2.28 0-3-2-3-3s2-4 2-4-2.824 1.144-4.5 4a4.5 4.5 0 0 0 3 5.5Z"></path><path d="M11 20a6 6 0 0 1-5.06-9.1C7.8 8.8 11.5 4 11.5 4s.6 1.7 1.8 3c1.7 1.8 4.7 3.5 4.7 7a6 6 0 0 1-7 6Z"></path></svg>
          </div>
          <p style={{ margin: 0, fontSize: '13px', fontWeight: '600', color: '#374151' }}>Emergency</p>
        </div>
      </div>

      <div className="recent_logs" style={{ padding: '0 20px', marginBottom: '20px' }}>
        {pendingVisitors.length > 0 && (
          <div style={{ marginBottom: '24px' }}>
            <h3 style={{ fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#9CA3AF', marginBottom: '12px', fontWeight: '700' }}>AWAITING APPROVAL</h3>
            {pendingVisitors.map(visitor => (
              <PendingItem key={visitor.id} visitor={visitor} />
            ))}
          </div>
        )}

        {rejectedVisitors.length > 0 && (
          <div style={{ marginBottom: '24px' }}>
            <h3 style={{ fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#9CA3AF', marginBottom: '12px', fontWeight: '700' }}>DENIED ENTRY</h3>
            {rejectedVisitors.map(visitor => (
              <RejectedItem key={visitor.id} visitor={visitor} />
            ))}
          </div>
        )}

        <h3 className="visiter_heading">Recent Logs</h3>

        {activeVisitors.length === 0 ? (
          <p style={{ textAlign: 'center', color: '#9CA3AF', padding: '20px' }}>No active visitor logs</p>
        ) : (
          activeVisitors.slice(0, 3).map((visitor) => (
            <LogItem key={visitor.id} visitor={visitor} />
          ))
        )}
      </div>

      <div className="recent_visiters">
        <h3 className="visiter_heading">Recent Visitors</h3>

        <div className="visiters_list" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {activeVisitors.length === 0 ? (
            <p style={{ textAlign: 'center', color: '#9CA3AF', padding: '20px' }}>No recent visitors found</p>
          ) : (
            activeVisitors.map((visitor) => (
              <div
                key={visitor.id}
                className="visiter_item"
                onClick={() => navigate(`/guard/visitor/${visitor.id}`)}
                style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', padding: '12px 16px', background: 'white', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}
              >
                <div className="visiter_icon_text" style={{ flex: 1, display: 'flex', gap: '12px', alignItems: 'center' }}>
                  {visitor.photo ? (
                    <img src={visitor.photo} alt={visitor.name} style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover' }} />
                  ) : (
                    <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: '#E0EEFF', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" id="user-check">
                        <path fill="#6563FF" d="M13.3,12.22A4.92,4.92,0,0,0,15,8.5a5,5,0,0,0-10,0,4.92,4.92,0,0,0,1.7,3.72A8,8,0,0,0,2,19.5a1,1,0,0,0,2,0,6,6,0,0,1,12,0,1,1,0,0,0,2,0A8,8,0,0,0,13.3,12.22ZM10,11.5a3,3,0,1,1,3-3A3,3,0,0,1,10,11.5ZM21.71,9.13a1,1,0,0,0-1.42,0l-2,2-.62-.63a1,1,0,0,0-1.42,0,1,1,0,0,0,0,1.41l1.34,1.34a1,1,0,0,0,1.41,0l2.67-2.67A1,1,0,0,0,21.71,9.13Z"></path>
                      </svg>
                    </div>
                  )}
                  <div className="visiter_text">
                    <p style={{ margin: 0, fontSize: '15px', fontWeight: 'bold', color: '#111827' }}>{visitor.name || "Unknown"}</p>
                    <span style={{ fontSize: '13px', color: '#6B7280' }}>Flat No. {visitor.flatNumber || "N/A"}</span>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px' }}>
                  <span style={{ fontSize: '11px', color: '#9CA3AF', fontWeight: '500' }}>
                    {new Date(visitor.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" id="ellipsis-v">
                    <path fill="#9CA3AF" d="M12,7a2,2,0,1,0-2-2A2,2,0,0,0,12,7Zm0,10a2,2,0,1,0,2,2A2,2,0,0,0,12,17Zm0-7a2,2,0,1,0,2,2A2,2,0,0,0,12,10Z"></path>
                  </svg>
                </div>
              </div>
            ))
          )}
        </div>
      </div>




      {/* Announcement Modal */}
      {showAnnounceModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(4px)', zIndex: 50, display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
          <div style={{ width: '100%', maxWidth: '420px', background: '#FFFFFF', borderTopLeftRadius: '24px', borderTopRightRadius: '24px', padding: '24px', boxShadow: '0 -4px 24px rgba(0,0,0,0.1)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ margin: 0, fontSize: '18px', fontWeight: '700', color: '#111827' }}>New Announcement</h2>
              <button type="button" onClick={() => setShowAnnounceModal(false)} style={{ background: '#F3F4F6', border: 'none', width: '32px', height: '32px', borderRadius: '50%', color: '#4B5563', fontSize: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>×</button>
            </div>
            <form onSubmit={handleAnnounce}>
              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#374151', marginBottom: '8px' }}>Title*</label>
                <input type="text" value={announceTitle} onChange={e => setAnnounceTitle(e.target.value)} placeholder="e.g. Water supply off tonight" required style={{ width: '100%', padding: '13px 16px', borderRadius: '12px', border: '1px solid #D1D5DB', fontSize: '14px', color: '#111827', background: '#F9FAFB', boxSizing: 'border-box' }} />
              </div>
              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#374151', marginBottom: '8px' }}>Message*</label>
                <textarea value={announceMsg} onChange={e => setAnnounceMsg(e.target.value)} placeholder="Write your message here..." required rows={3} style={{ width: '100%', padding: '13px 16px', borderRadius: '12px', border: '1px solid #D1D5DB', fontSize: '14px', color: '#111827', background: '#F9FAFB', boxSizing: 'border-box', resize: 'none' }} />
              </div>
              <button type="submit" disabled={announceLoading} style={{ width: '100%', padding: '15px', background: '#9333EA', color: '#FFFFFF', border: 'none', borderRadius: '14px', fontSize: '15px', fontWeight: '700', cursor: 'pointer', boxShadow: '0 4px 12px rgba(147, 51, 234, 0.25)', opacity: announceLoading ? 0.7 : 1 }}>
                {announceLoading ? 'Sending...' : '📢 Send Announcement'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Home;
