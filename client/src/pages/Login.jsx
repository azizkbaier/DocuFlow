import React, { useState } from "react";
import { FaEye, FaEyeSlash } from "react-icons/fa6";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import ThemeToggle from "./ThemeToggle";
import "../styles/Login.css";

const Login = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [selectedRole, setSelectedRole] = useState("client");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    let email = e.target.email.value;
    let password = e.target.password.value;

    if (email.length > 0 && password.length > 0) {
      const formData = { email, password };

      try {
        const response = await axios.post(
          "http://localhost:3000/api/v1/login",
          formData
        );

        // Vérifier si le rôle correspond
        if (response.data.user.role !== selectedRole && selectedRole !== "any") {
          toast.error(`Vous êtes un ${response.data.user.role}, pas un ${selectedRole}`);
          setIsLoading(false);
          return;
        }

        localStorage.setItem("auth", JSON.stringify(response.data.token));
        localStorage.setItem("user", JSON.stringify(response.data.user));

        toast.success("Connexion réussie!");

        // Redirection selon le rôle
        if (response.data.user.role === "admin") {
          navigate("/admin");
        } else {
          navigate("/dashboard");
        }
      } catch (err) {
        console.log("AXIOS ERROR 👉", err);
        toast.error(err.response?.data?.msg || "Erreur de connexion");
      } finally {
        setIsLoading(false);
      }
    } else {
      toast.error("Veuillez remplir tous les champs");
      setIsLoading(false);
    }
  };

  return (
    <div className="login-modern">
      <ThemeToggle />

      <div className="login-container">
        {/* Left Side - Visual */}
        <div className="login-visual slide-in-left">
          <div className="visual-content">
            <h1 className="visual-title">
              Bienvenue sur <span className="visual-gradient">DocuFlow</span>
            </h1>
            <p className="visual-description">
              Gérez vos documents intelligemment avec notre plateforme sécurisée
            </p>
            <div className="visual-features">
              <div className="visual-feature">
                <span className="feature-icon">✓</span>
                <span>Sécurité maximale</span>
              </div>
              <div className="visual-feature">
                <span className="feature-icon">✓</span>
                <span>Interface intuitive</span>
              </div>
              <div className="visual-feature">
                <span className="feature-icon">✓</span>
                <span>Accès multi-plateforme</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side - Form */}
        <div className="login-form-container slide-in-right">
          <div className="login-form-wrapper">
            <div className="login-header">
              <h2 className="login-title">Connexion</h2>
              <p className="login-subtitle">Accédez à votre espace personnel</p>
            </div>

            {/* Role Selection */}
            <div className="role-selection-modern">
              <label className="role-label">Vous êtes :</label>
              <div className="role-buttons-modern">
                <button
                  type="button"
                  className={`role-btn-modern ${selectedRole === "client" ? "active" : ""}`}
                  onClick={() => setSelectedRole("client")}
                >
                  <span className="role-icon">👤</span>
                  <span>Client</span>
                </button>
                <button
                  type="button"
                  className={`role-btn-modern ${selectedRole === "agent" ? "active" : ""}`}
                  onClick={() => setSelectedRole("agent")}
                >
                  <span className="role-icon">👨‍💼</span>
                  <span>Agent</span>
                </button>
                <button
                  type="button"
                  className={`role-btn-modern ${selectedRole === "admin" ? "active" : ""}`}
                  onClick={() => setSelectedRole("admin")}
                >
                  <span className="role-icon">🛡️</span>
                  <span>Admin</span>
                </button>
              </div>
            </div>

            <form onSubmit={handleLoginSubmit} className="login-form">
              <div className="form-group">
                <label htmlFor="email" className="form-label">Email</label>
                <input
                  id="email"
                  type="email"
                  placeholder="votre@email.com"
                  name="email"
                  className="input-modern"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="password" className="form-label">Mot de passe</label>
                <div className="password-input-wrapper">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    name="password"
                    className="input-modern"
                    required
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
              </div>

              <div className="form-options">
                <label className="checkbox-label">
                  <input type="checkbox" id="remember" />
                  <span>Se souvenir de moi</span>
                </label>
                <a href="#" className="forgot-link">
                  Mot de passe oublié ?
                </a>
              </div>

              <button
                type="submit"
                className="btn-modern btn-primary btn-full"
                disabled={isLoading}
              >
                {isLoading ? (
                  <span className="loading-spinner">⏳ Connexion...</span>
                ) : (
                  <span>Se connecter</span>
                )}
              </button>

              <div className="divider">
                <span>ou</span>
              </div>

              <button type="button" className="btn-modern btn-google">
                <svg width="18" height="18" viewBox="0 0 18 18">
                  <path fill="#4285F4" d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.874 2.684-6.615z"/>
                  <path fill="#34A853" d="M9 18c2.43 0 4.467-.806 5.956-2.184l-2.908-2.258c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332C2.438 15.983 5.482 18 9 18z"/>
                  <path fill="#FBBC05" d="M3.964 10.707c-.18-.54-.282-1.117-.282-1.707 0-.593.102-1.17.282-1.709V4.958H.957C.347 6.173 0 7.548 0 9c0 1.452.348 2.827.957 4.042l3.007-2.335z"/>
                  <path fill="#EA4335" d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0 5.482 0 2.438 2.017.957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z"/>
                </svg>
                <span>Continuer avec Google</span>
              </button>
            </form>

            <p className="form-footer">
              Pas encore de compte ?{" "}
              <Link to="/register" className="link-primary">
                S'inscrire
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;