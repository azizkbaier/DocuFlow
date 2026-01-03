import React, { useEffect, useState } from "react";
import { FaEye, FaEyeSlash } from "react-icons/fa6";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import "../styles/LoginModern.css";

const Register = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const navigate = useNavigate();

  const token = localStorage.getItem("auth");

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    const { name, email, password, confirmPassword } = formData;

    // Validation
    if (!name || !email || !password || !confirmPassword) {
      toast.error("Veuillez remplir tous les champs");
      setIsLoading(false);
      return;
    }

    if (name.length < 3) {
      toast.error("Le nom doit contenir au moins 3 caractères");
      setIsLoading(false);
      return;
    }

    if (password.length < 6) {
      toast.error("Le mot de passe doit contenir au moins 6 caractères");
      setIsLoading(false);
      return;
    }

    if (password !== confirmPassword) {
      toast.error("Les mots de passe ne correspondent pas");
      setIsLoading(false);
      return;
    }

    try {
      const response = await axios.post("http://localhost:3000/api/v1/register", {
        username: name,
        email,
        password,
      });

      toast.success("Inscription réussie! Redirection vers la connexion...");
      setTimeout(() => {
        navigate("/login");
      }, 1500);
    } catch (err) {
      toast.error(err.response?.data?.msg || "Erreur lors de l'inscription");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      toast.success("Vous êtes déjà connecté");
      navigate("/dashboard");
    }
  }, []);

  return (
    <div className="login-modern register-modern">
      <div className="login-container">
        {/* Left Side - Visual */}
        <div className="login-visual slide-in-left">
          <div className="visual-content">
            <h1 className="visual-title">
              Créez votre <span className="visual-gradient">compte</span>
            </h1>
            <p className="visual-description">
              Rejoignez des milliers d'utilisateurs qui font confiance à DocuFlow pour gérer leurs documents
            </p>
            <div className="visual-features">
              <div className="visual-feature">
                <span className="feature-icon">✓</span>
                <span>Inscription gratuite</span>
              </div>
              <div className="visual-feature">
                <span className="feature-icon">✓</span>
                <span>Aucune carte de crédit requise</span>
              </div>
              <div className="visual-feature">
                <span className="feature-icon">✓</span>
                <span>Accès immédiat</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side - Form */}
        <div className="login-form-container slide-in-right">
          <div className="login-form-wrapper">
            <div className="login-header">
              <h2 className="login-title">S'inscrire</h2>
              <p className="login-subtitle">Créez votre compte en quelques secondes</p>
            </div>

            <form onSubmit={handleRegisterSubmit} className="login-form">
              <div className="form-group">
                <label htmlFor="name" className="form-label">Nom complet</label>
                <input
                  id="name"
                  type="text"
                  placeholder="Jean Dupont"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className="input-modern"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="email" className="form-label">Email</label>
                <input
                  id="email"
                  type="email"
                  placeholder="votre@email.com"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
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
                    value={formData.password}
                    onChange={handleInputChange}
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

              <div className="form-group">
                <label htmlFor="confirmPassword" className="form-label">Confirmer le mot de passe</label>
                <div className="password-input-wrapper">
                  <input
                    id="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="••••••••"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleInputChange}
                    className="input-modern"
                    required
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    aria-label="Toggle confirm password visibility"
                  >
                    {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="btn-modern btn-primary btn-full"
                disabled={isLoading}
              >
                {isLoading ? (
                  <span className="loading-spinner">⏳ Création du compte...</span>
                ) : (
                  <span>S'inscrire</span>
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
                <span>S'inscrire avec Google</span>
              </button>
            </form>

            <p className="form-footer">
              Vous avez déjà un compte ?{" "}
              <Link to="/login" className="link-primary">
                Se connecter
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
