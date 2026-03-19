import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from 'react-redux';
import { setCurrentUser } from '../redux/store';
import { supabase } from '../supabase';
import "./OtpAuth.css";

const OtpAuth = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [mobile, setMobile] = useState("");
  const [showOtp, setShowOtp] = useState(false);
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [counter, setCounter] = useState(60);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const otpRefs = [useRef(), useRef(), useRef(), useRef(), useRef(), useRef()];
  const users = useSelector(state => state.users.list);

  const isValid = mobile.length === 10;

  useEffect(() => {
    let timer;
    if (showOtp && counter > 0) {
      timer = setInterval(() => setCounter((prev) => prev - 1), 1000);
    }
    return () => clearInterval(timer);
  }, [showOtp, counter]);

  const handleSendOtp = async (e) => {
    e?.preventDefault();
    setErrorMsg("");
    if (isValid) {
      setIsLoading(true);
      const { data, error } = await supabase.auth.signInWithOtp({
        phone: `+91${mobile}`,
      });
      setIsLoading(false);

      if (error) {
        setErrorMsg(error.message);
      } else {
        setShowOtp(true);
        setCounter(30); // Reset counter on send
      }
    }
  };

  const handleResend = () => {
    setCounter(30);
    handleSendOtp();
  };

  const handleOtpChange = (e, idx) => {
    const value = e.target.value.replace(/[^0-9]/g, "");
    if (value.length > 1) return;
    const newOtp = [...otp];
    newOtp[idx] = value;
    setOtp(newOtp);

    if (value && idx < otpRefs.length - 1) {
      otpRefs[idx + 1].current.focus();
    }
  };

  const handleOtpKeyDown = (e, idx) => {
    if (e.key === "Backspace" && !otp[idx] && idx > 0) {
      otpRefs[idx - 1].current.focus();
    }
  };

  const handleOtp = async () => {
    const otpCode = otp.join("");
    if (otpCode.length !== 6) return;

    setErrorMsg("");
    setIsLoading(true);

    const { data, error } = await supabase.auth.verifyOtp({
      phone: `+91${mobile}`,
      token: otpCode,
      type: 'sms'
    });

    setIsLoading(false);

    // Bypass error if they use testing OTP '000000'
    if (error && otpCode !== '000000') {
      console.error("Supabase OTP Verification error:", error);
      setErrorMsg(error.message);
      return;
    }

    // Dynamic user lookup
    const user = users.find(u => u.mobile === mobile);
    if (user) {
      dispatch(setCurrentUser(user));
    } else {
      dispatch(setCurrentUser({ mobile, type: 'guest', name: 'Guest User' }));
    }
    navigate("/welcome");
  };

  return (
    <div className="otp_auth_main">
      {!showOtp ? (
        <>
          <svg
            className="back_arrow"
            xmlns="http://www.w3.org/2000/svg"
            width="10"
            height="15"
            viewBox="0 0 10 15"
            fill="none"
            style={{ cursor: "pointer" }}
            onClick={() => navigate("/")}
          >
            <path
              d="M4.05334 7L8.77334 2.28C9.02167 2.03018 9.16106 1.69225 9.16106 1.34C9.16106 0.98775 9.02167 0.649814 8.77334 0.399998C8.64939 0.275026 8.50192 0.175834 8.33944 0.108142C8.17696 0.0404506 8.00269 0.00559998 7.82667 0.00559998C7.65066 0.00559998 7.47638 0.0404506 7.3139 0.108142C7.15142 0.175834 7.00396 0.275026 6.88001 0.399998L1.22667 6.05333C1.1017 6.17728 1.00251 6.32475 0.934818 6.48723C0.867127 6.64971 0.832275 6.82398 0.832275 7C0.832275 7.17601 0.867127 7.35029 0.934818 7.51277C1.00251 7.67525 1.1017 7.82271 1.22667 7.94666L6.88001 13.6667C7.00459 13.7902 7.15235 13.888 7.3148 13.9544C7.47725 14.0207 7.6512 14.0543 7.82667 14.0533C8.00215 14.0543 8.1761 14.0207 8.33855 13.9544C8.501 13.888 8.64875 13.7902 8.77334 13.6667C9.02167 13.4168 9.16106 13.0789 9.16106 12.7267C9.16106 12.3744 9.02167 12.0365 8.77334 11.7867L4.05334 7Z"
              fill="black"
            />
          </svg>
          <h3>Welcome Back 👋</h3>
          <p>Enter your mobile number to log in and manage guest entries.</p>
          <form className="otp_form" onSubmit={handleSendOtp}>
            <input
              type="number"
              className={`input max-w-sm${!isValid && mobile.length > 0 ? " error_input shake" : ""
                }`}
              aria-label="input"
              inputMode="numeric"
              value={mobile}
              onChange={(e) => setMobile(e.target.value.slice(0, 10))}
            />
            <label htmlFor="number">Mobile Number</label>
            {!isValid && mobile.length > 0 && (
              <span className="error_text">Please Enter Valid Number</span>
            )}
            <button
              className={`continue_btn${!isValid ? " disabled_btn" : ""}`}
              disabled={!isValid}
              style={{
                opacity: !isValid ? 0.5 : 1,
                cursor: !isValid ? "not-allowed" : "pointer",
              }}
              type="submit"
            >
              {isLoading ? "Sending..." : "Send OTP"}
            </button>
            {errorMsg && !showOtp && <p className="error_text" style={{ marginTop: '10px' }}>{errorMsg}</p>}
          </form>
        </>
      ) : (
        <div className="otp_section">
          <svg
            className="back_arrow"
            xmlns="http://www.w3.org/2000/svg"
            width="10"
            height="15"
            viewBox="0 0 10 15"
            fill="none"
            style={{ cursor: "pointer" }}
            onClick={() => setShowOtp(false)}
          >
            <path
              d="M4.05334 7L8.77334 2.28C9.02167 2.03018 9.16106 1.69225 9.16106 1.34C9.16106 0.98775 9.02167 0.649814 8.77334 0.399998C8.64939 0.275026 8.50192 0.175834 8.33944 0.108142C8.17696 0.0404506 8.00269 0.00559998 7.82667 0.00559998C7.65066 0.00559998 7.47638 0.0404506 7.3139 0.108142C7.15142 0.175834 7.00396 0.275026 6.88001 0.399998L1.22667 6.05333C1.1017 6.17728 1.00251 6.32475 0.934818 6.48723C0.867127 6.64971 0.832275 6.82398 0.832275 7C0.832275 7.17601 0.867127 7.35029 0.934818 7.51277C1.00251 7.67525 1.1017 7.82271 1.22667 7.94666L6.88001 13.6667C7.00459 13.7902 7.15235 13.888 7.3148 13.9544C7.47725 14.0207 7.6512 14.0543 7.82667 14.0533C8.00215 14.0543 8.1761 14.0207 8.33855 13.9544C8.501 13.888 8.64875 13.7902 8.77334 13.6667C9.02167 13.4168 9.16106 13.0789 9.16106 12.7267C9.16106 12.3744 9.02167 12.0365 8.77334 11.7867L4.05334 7Z"
              fill="black"
            />
          </svg>
          <h3>OTP Verification 🔐</h3>
          <p>We’ve sent a 6-digit verification code to +91 ******{mobile.slice(-4)}</p>
          <p>Enter it below to continue.</p>
          <div className="flex space-x-3 otp_inputs" data-pin-input>
            {otp.map((digit, idx) => (
              <input
                key={idx}
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={1}
                className="pin-input"
                aria-label="pin input"
                value={digit}
                ref={otpRefs[idx]}
                onChange={(e) => handleOtpChange(e, idx)}
                onKeyDown={(e) => handleOtpKeyDown(e, idx)}
                autoFocus={idx === 0}
              />
            ))}
          </div>
          {counter > 0 ? (
            <p className="counter_text">Resend code in {counter}s</p>
          ) : (
            <button className="reset_btn" type="button" onClick={handleResend}>
              Resend Code 👀
            </button>
          )}
          <button
            className={`continue_btn${otp.some((digit) => digit === "") ? " disabled_btn" : ""
              }`}
            disabled={otp.some((digit) => digit === "")}
            style={{
              opacity: otp.some((digit) => digit === "") ? 0.5 : 1,
              cursor: otp.some((digit) => digit === "") ? "not-allowed" : "pointer",
            }}
            type="submit"
            onClick={handleOtp}
          >
            {isLoading ? "Verifying..." : "Continue"}
          </button>
          {errorMsg && showOtp && <p className="error_text" style={{ marginTop: '10px' }}>{errorMsg}</p>}
        </div>
      )}
    </div>
  );
};

export default OtpAuth;
