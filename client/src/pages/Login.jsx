import React, { useEffect, useState } from "react";
import Image from "../assets/image.png";
import Logo from "../assets/logo.png";
import GoogleSvg from "../assets/icons8-google.svg";
import { FaEye } from "react-icons/fa6";
import { FaEyeSlash } from "react-icons/fa6";
import "../styles/Login.css";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";

const Login = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [selectedRole, setSelectedRole] = useState("client");
  const navigate = useNavigate();

  const handleLoginSubmit = async (e) => {
    e.preventDefault();

    let email = e.target.email.value;
    let password = e.target.password.value;

    if (email.length > 0 && password.length > 0) {
      const formData = { email, password };

      try {
        const response = await axios.post(
          "http://localhost:3000/api/v1/login",
          formData
        );

        // Check if user role matches selected role
        if (response.data.user.role !== selectedRole && selectedRole !== "any") {
          toast.error(`Vous êtes un ${response.data.user.role}, pas un ${selectedRole}`);
          return;
        }

        localStorage.setItem("auth", JSON.stringify(response.data.token));
        localStorage.setItem("user", JSON.stringify(response.data.user));

        toast.success("Connexion réussie!");
        
        // Redirect based on role
        if (response.data.user.role === "admin") {
          navigate("/admin");
        } else {
          navigate("/dashboard");
        }
      } catch (err) {
        console.log("AXIOS ERROR 👉", err);
        toast.error(err.response?.data?.msg || "Erreur de connexion");
      }
    } else {
      toast.error("Veuillez remplir tous les champs");
    }
  };


  /* useEffect(() => {
    if (isLoggedIn) {
      toast.success("You already logged in");
      navigate("/dashboard");
    }
  }, [isLoggedIn]); */

  return (
    <div className="login-main">
      <div className="login-left">
        <img src={Image} alt="" />
      </div>
      <div className="login-right">
        <div className="login-right-container">
          <div className="login-logo">
            <img src={Logo} alt="" />
          </div>
          <div className="login-center">
            <h2>Bienvenue!</h2>
            <p>Connectez-vous à votre compte</p>
            
            {/* Role Selection */}
            <div className="role-selection">
              <label>Vous êtes un:</label>
              <div className="role-buttons">
                <button
                  type="button"
                  className={`role-btn ${selectedRole === "client" ? "active" : ""}`}
                  onClick={() => setSelectedRole("client")}
                >
                  👤 Client
                </button>
                <button
                  type="button"
                  className={`role-btn ${selectedRole === "agent" ? "active" : ""}`}
                  onClick={() => setSelectedRole("agent")}
                >
                  👨‍💼 Agent
                </button>
                <button
                  type="button"
                  className={`role-btn ${selectedRole === "admin" ? "active" : ""}`}
                  onClick={() => setSelectedRole("admin")}
                >
                  🛡️ Admin
                </button>
              </div>
            </div>

            <form onSubmit={handleLoginSubmit}>
              <input type="email" placeholder="Email" name="email" required />
              <div className="pass-input-div">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Mot de passe"
                  name="password"
                  required
                />
                {showPassword ? (
                  <FaEyeSlash
                    onClick={() => {
                      setShowPassword(!showPassword);
                    }}
                  />
                ) : (
                  <FaEye
                    onClick={() => {
                      setShowPassword(!showPassword);
                    }}
                  />
                )}
              </div>

              <div className="login-center-options">
                <div className="remember-div">
                  <input type="checkbox" id="remember-checkbox" />
                  <label htmlFor="remember-checkbox">
                    Se souvenir de moi
                  </label>
                </div>
                <a href="#" className="forgot-pass-link">
                  Mot de passe oublié?
                </a>
              </div>
              <div className="login-center-buttons">
                <button type="submit">Se Connecter</button>
                <button type="button">
                  <img src={GoogleSvg} alt="" />
                  Connexion avec Google
                </button>
              </div>
            </form>
          </div>

          <p className="login-bottom-p">
            Pas de compte? <Link to="/register">S'inscrire</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
