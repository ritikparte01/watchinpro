import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { addVisitor } from "../redux/store";
import { supabase } from "../supabase";
import "./AddVisitor.css";

const AddVisitor = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [step, setStep] = useState(0);
  const [mobile, setMobile] = useState("");
  const [name, setName] = useState("");
  const [reason, setReason] = useState("");
  const [estTime, setEstTime] = useState("");
  const [from, setFrom] = useState("");
  const [flatNumber, setFlatNumber] = useState("");
  const [photo, setPhoto] = useState(null);

  const handleNext = () => {
    if (step === 2) {
      // We are transitioning from the details form to the success screen
      // Dispatch the visitor data to Redux
      const newVisitor = {
        id: Date.now().toString(),
        name,
        mobile,
        reason,
        estTime,
        from,
        flatNumber,
        photo,
        status: 'pending',
        timestamp: new Date().toISOString()
      };
      
      dispatch(addVisitor(newVisitor));

      // Push to Supabase db
      supabase.from('visitors').insert([{
        name, 
        mobile, 
        reason, 
        est_time: String(estTime), 
        from_location: from, 
        flat_number: flatNumber, 
        photo, 
        status: 'pending', 
        timestamp: newVisitor.timestamp
      }]).then();
    }
    
    if (step < 3) setStep(step + 1);
  };

  const handleDone = () => {
    navigate("/guard/home");
  };

  const handleBack = () => {
    if (step > 0) {
      setStep(step - 1);
    } else {
      navigate("/guard/home");
    }
  };

  const handlePhotoCapture = (e) => {
    const file = e.target.files[0];
    if (file) {
      setPhoto(URL.createObjectURL(file));
    }
  };

  return (
    <div className={`add_visitor_container ${step === 0 ? "step_0_bg" : "step_other_bg"}`}>
      {/* Back Arrow for Steps 1+ */}
      {step > 0 && step < 3 && (
        <svg
          className="add_visitor_back_arrow"
          xmlns="http://www.w3.org/2000/svg"
          width="10"
          height="15"
          viewBox="0 0 10 15"
          fill="none"
          onClick={handleBack}
        >
          <path
            d="M4.05334 7L8.77334 2.28C9.02167 2.03018 9.16106 1.69225 9.16106 1.34C9.16106 0.98775 9.02167 0.649814 8.77334 0.399998C8.64939 0.275026 8.50192 0.175834 8.33944 0.108142C8.17696 0.0404506 8.00269 0.00559998 7.82667 0.00559998C7.65066 0.00559998 7.47638 0.0404506 7.3139 0.108142C7.15142 0.175834 7.00396 0.275026 6.88001 0.399998L1.22667 6.05333C1.1017 6.17728 1.00251 6.32475 0.934818 6.48723C0.867127 6.64971 0.832275 6.82398 0.832275 7C0.832275 7.17601 0.867127 7.35029 0.934818 7.51277C1.00251 7.67525 1.1017 7.82271 1.22667 7.94666L6.88001 13.6667C7.00459 13.7902 7.15235 13.888 7.3148 13.9544C7.47725 14.0207 7.6512 14.0543 7.82667 14.0533C8.00215 14.0543 8.1761 14.0207 8.33855 13.9544C8.501 13.888 8.64875 13.7902 8.77334 13.6667C9.02167 13.4168 9.16106 13.0789 9.16106 12.7267C9.16106 12.3744 9.02167 12.0365 8.77334 11.7867L4.05334 7Z"
            fill="black"
          />
        </svg>
      )}

      {/* Step 0: Onboarding */}
      {step === 0 && (
        <>
          <div className="onboarding_content">
            <div className="onboarding_card">
              <h2>Add Visitor</h2>
              <p>Log your visitor's details, take a photo, and send an instant entry request to the resident.</p>
              
              <div className="dots_container">
                <span className="dot active"></span>
                <span className="dot"></span>
              </div>

              <button className="primary_button mt-auto" onClick={handleNext}>
                Get Started
              </button>
            </div>
          </div>
        </>
      )}

      {/* Step 1: Mobile Number */}
      {step === 1 && (
        <div className="mobile_step">
          <h2 className="step_title">Enter Mobile Number</h2>
          <p className="step_subtitle">Enter your mobile number to log in</p>
          
          <div className="input_group_horizontal" style={{ marginTop: '30px' }}>
            <div className="country_code">
              <span className="flag">🇮🇳</span> +91
            </div>
            <input 
              type="tel" 
              maxLength={10}
              className="visitor_input mobile_input" 
              placeholder=""
              value={mobile}
              onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
            />
          </div>
          <label className="input_label_below">Mobile Number</label>

          <button 
            className={`primary_button bottom_fixed ${mobile.length !== 10 ? 'disabled' : ''}`} 
            onClick={handleNext}
            disabled={mobile.length !== 10}
          >
            Continue
          </button>
        </div>
      )}

      {/* Step 2: Details */}
      {step === 2 && (
        <div className="details_step">
          <h2 className="step_title text-center">Enter Details</h2>
          
          <div className="form_container">
            <div className="input_group">
              <label className="floating_label">Name</label>
              <input 
                type="text" 
                className="visitor_input" 
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Honey Singh"
              />
            </div>

            <div className="input_group">
              <label className="floating_label">Flat Number</label>
              <input 
                type="text" 
                className="visitor_input" 
                value={flatNumber}
                onChange={(e) => setFlatNumber(e.target.value)}
                placeholder="202"
              />
            </div>
            
            <div className="input_group">
              <label className="floating_label">Reason</label>
              <input 
                type="text" 
                className="visitor_input" 
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="BlueDart Delivery"
              />
            </div>

            <div className="input_group">
              <label className="floating_label">EST. Time</label>
              <input 
                type="text" 
                className="visitor_input" 
                value={estTime}
                onChange={(e) => setEstTime(e.target.value)}
                placeholder="10 Mins"
              />
            </div>

            <div className="input_group border_none">
              <label className="floating_label top_label">From</label>
              <input 
                type="text" 
                className="visitor_input" 
                value={from}
                onChange={(e) => setFrom(e.target.value)}
                placeholder="BlueDart Delivery"
              />
            </div>

            <div className="photo_capture_container" style={{ marginTop: '10px' }}>
              <input 
                type="file" 
                accept="image/*" 
                capture="environment" 
                id="cameraInput" 
                onChange={handlePhotoCapture} 
                style={{ display: 'none' }} 
              />
              <button 
                className="dark_button" 
                style={{ marginTop: 0 }}
                onClick={() => document.getElementById('cameraInput').click()}
              >
                {photo ? "Retake Photo" : "Capture Photo"}
              </button>
              
              {photo && (
                <div style={{ marginTop: '12px', textAlign: 'center' }}>
                  <img 
                    src={photo} 
                    alt="Captured" 
                    style={{ width: '80px', height: '80px', objectFit: 'cover', borderRadius: '12px', border: '2px solid #3B82F6' }} 
                  />
                </div>
              )}
            </div>
          </div>

          <p className="patience_text">Thank You for Your Patience</p>

          <button 
             className={`primary_button bottom_fixed ${(!name || !reason || !flatNumber) ? 'disabled' : ''}`} 
             onClick={handleNext}
             disabled={!name || !reason || !flatNumber}
          >
            Continue
          </button>
        </div>
      )}

      {/* Step 3: Success Screen */}
      {step === 3 && (
        <div className="success_step">
          <div className="success_icon_container">
             <div className="check_circle">
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12"></polyline>
                </svg>
             </div>
             {/* Simple decorative items around circle */}
             <div className="confetti c1"></div>
             <div className="confetti c2"></div>
             <div className="confetti c3"></div>
             <div className="confetti c4"></div>
          </div>

          <h2 className="success_title">Visitor Notification Sent</h2>
          <p className="success_subtitle">Notification Sent to Flat No. {flatNumber || "202"}</p>

          <button className="primary_button bottom_fixed" onClick={handleDone}>
            Done
          </button>
        </div>
      )}
    </div>
  );
};

export default AddVisitor;
