import { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";
import { useDispatch } from "react-redux";
import { supabase } from "./supabase";
import { 
  setUsers, setVisitors, setDeliveries, setAnnouncements, 
  setPreApprovals, setServiceRequests, setPanicAlerts 
} from "./redux/store";
import reactLogo from "./assets/react.svg";
import viteLogo from "/vite.svg";
import "./App.css";
import Loader from "./Components/Loader";
import RouteLoader from "./Components/RouteLoader";
import Login from "./Common/Login";
import OtpAuth from "./Common/OtpAuth";
import Welcome from "./Common/Welcome";
import GuardHome from "./Guard/Home";
import AddVisitor from "./Guard/AddVisitor";
import VisitorDetails from "./Guard/VisitorDetails";
import Deliveries from "./Guard/Deliveries";
import GuardAnnounce from "./Guard/Announce";
import VerifyPass from "./Guard/VerifyPass";
import ResidentHome from "./Resident/Home";
import PreApprove from "./Resident/PreApprove";
import ServiceRequest from "./Resident/ServiceRequest";
import Profile from "./Common/Profile";

function SupabaseSync() {
  const dispatch = useDispatch();

  useEffect(() => {
    // Initial fetch
    const fetchData = async () => {
      const { data: usersData } = await supabase.from('users').select('*');
      if (usersData) {
        const mappedUsers = usersData.map(u => ({
          ...u,
          flatNumber: u.flat_number,
          joiningDate: u.joining_date,
          livingSinceDate: u.living_since_date
        }));
        dispatch(setUsers(mappedUsers));
      }

      const { data: vData } = await supabase.from('visitors').select('*').order('timestamp', { ascending: false });
      if (vData) {
        const mappedVisitors = vData.map(v => ({
          ...v,
          flatNumber: v.flat_number,
          estTime: v.est_time,
          from: v.from_location,
          photo: v.photo_url || v.photo
        }));
        dispatch(setVisitors(mappedVisitors));
      }

      const { data: dData } = await supabase.from('deliveries').select('*').order('timestamp', { ascending: false });
      if (dData) {
        const mappedDeliveries = dData.map(d => ({
          ...d,
          flatNumber: d.flat_number,
        }));
        dispatch(setDeliveries(mappedDeliveries));
      }

      const { data: aData } = await supabase.from('announcements').select('*').order('timestamp', { ascending: false });
      if (aData) dispatch(setAnnouncements(aData));

      const { data: pData } = await supabase.from('pre_approvals').select('*').order('created_at', { ascending: false });
      if (pData) dispatch(setPreApprovals(pData));

      const { data: sData } = await supabase.from('service_requests').select('*').order('created_at', { ascending: false });
      if (sData) dispatch(setServiceRequests(sData));

      const { data: panicData } = await supabase.from('panic_alerts').select('*').order('created_at', { ascending: false });
      if (panicData) dispatch(setPanicAlerts(panicData));
    };
    fetchData();

    // Realtime subscriptions
    const usersSub = supabase.channel('public:users')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'users' }, async () => {
        const { data } = await supabase.from('users').select('*');
        if (data) {
          const mappedUsers = data.map(u => ({
            ...u,
            flatNumber: u.flat_number,
            joiningDate: u.joining_date,
            livingSinceDate: u.living_since_date
          }));
          dispatch(setUsers(mappedUsers));
        }
      }).subscribe();

    const visitorsSub = supabase.channel('public:visitors')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'visitors' }, async () => {
        const { data } = await supabase.from('visitors').select('*').order('timestamp', { ascending: false });
        if (data) {
          const mappedVisitors = data.map(v => ({
            ...v,
            flatNumber: v.flat_number,
            estTime: v.est_time,
            from: v.from_location,
            photo: v.photo_url || v.photo
          }));
          dispatch(setVisitors(mappedVisitors));
        }
      }).subscribe();

    const deliveriesSub = supabase.channel('public:deliveries')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'deliveries' }, async () => {
        const { data } = await supabase.from('deliveries').select('*').order('timestamp', { ascending: false });
        if (data) {
          const mappedDeliveries = data.map(d => ({
            ...d,
            flatNumber: d.flat_number,
          }));
          dispatch(setDeliveries(mappedDeliveries));
        }
      }).subscribe();

    const announcementsSub = supabase.channel('public:announcements')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'announcements' }, async () => {
        const { data } = await supabase.from('announcements').select('*').order('timestamp', { ascending: false });
        if (data) dispatch(setAnnouncements(data));
      }).subscribe();

    const preApprovalsSub = supabase.channel('public:pre_approvals')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'pre_approvals' }, async () => {
        const { data } = await supabase.from('pre_approvals').select('*').order('created_at', { ascending: false });
        if (data) dispatch(setPreApprovals(data));
      }).subscribe();

    const serviceRequestsSub = supabase.channel('public:service_requests')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'service_requests' }, async () => {
        const { data } = await supabase.from('service_requests').select('*').order('created_at', { ascending: false });
        if (data) dispatch(setServiceRequests(data));
      }).subscribe();

    const panicAlertsSub = supabase.channel('public:panic_alerts')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'panic_alerts' }, async () => {
        const { data } = await supabase.from('panic_alerts').select('*').order('created_at', { ascending: false });
        if (data) dispatch(setPanicAlerts(data));
      }).subscribe();

    return () => {
      supabase.removeChannel(usersSub);
      supabase.removeChannel(visitorsSub);
      supabase.removeChannel(deliveriesSub);
      supabase.removeChannel(announcementsSub);
      supabase.removeChannel(preApprovalsSub);
      supabase.removeChannel(serviceRequestsSub);
      supabase.removeChannel(panicAlertsSub);
    };
  }, [dispatch]);

  return null;
}

function AppContent() {
  const [showRouteLoader, setShowRouteLoader] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setShowRouteLoader(true);
    const timer = setTimeout(() => setShowRouteLoader(false), 1000); // Show for 1s
    return () => clearTimeout(timer);
  }, [location]);

  return (
    <>
      <SupabaseSync />
      {showRouteLoader && <RouteLoader />}
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/otp-auth" element={<OtpAuth />} />
        <Route path="/welcome" element={<Welcome />} />
        <Route path="/guard/home" element={<GuardHome />} />
        <Route path="/guard/add-visitor" element={<AddVisitor />} />
        <Route path="/guard/visitor/:id" element={<VisitorDetails />} />
        <Route path="/guard/deliveries" element={<Deliveries />} />
        <Route path="/guard/announce" element={<GuardAnnounce />} />
        <Route path="/guard/verify-pass" element={<VerifyPass />} />
        <Route path="/resident/home" element={<ResidentHome />} />
        <Route path="/resident/pre-approve" element={<PreApprove />} />
        <Route path="/resident/service-request" element={<ServiceRequest />} />
        <Route path="/profile" element={<Profile />} />
      </Routes>
    </>
  );
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;
