import React from "react";
import "./Login.css";
import { useNavigate } from "react-router-dom";

function Login() {
  const navigate = useNavigate();

  const handleLogin = () => {
    navigate("/otp-auth");
  };

  return (
    <div className="login_main">
      <img src="/images/logo/logo_line.png" alt="logo" className="login_logo" />
      <div className="login_content">
        <h2>Visitor Entry. Resident Safety. Handled Smartly.</h2>
        <p>
          Effortless guest logging. <span>Maximum safety.</span>
        </p>
        <button
          className="btn btn-gradient btn-primary w-100 login_btn"
          onClick={handleLogin}
        >
          Login
        </button>
        <p className="singup_link">
          Don’t have an account? <a>[Sign Up]</a>
        </p>
      </div>
    </div>
  );
}

export default Login;
