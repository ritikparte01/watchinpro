import { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";
import reactLogo from "./assets/react.svg";
import viteLogo from "/vite.svg";
import "./App.css";
import Loader from "./Components/Loader";
import RouteLoader from "./Components/RouteLoader";
import Login from "./Common/Login";
import OtpAuth from "./Common/OtpAuth";
import Welcome from "./Common/Welcome";
import GuardHome from "./Guard/Home";
import ResidentHome from "./Resident/Home";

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
      {showRouteLoader && <RouteLoader />}
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/otp-auth" element={<OtpAuth />} />
        <Route path="/welcome" element={<Welcome />} />
        <Route path="/guard/home" element={<GuardHome />} />
        <Route path="/resident/home" element={<ResidentHome />} />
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
