import React from 'react';
import { Link } from 'react-router-dom';
import ThemeToggle from './ThemeToggle';
import '../styles/Landing.css';

const Landing = () => {
  return (
    <div className="landing-modern">
      <ThemeToggle />
      
      {/* Hero Section */}
      <section className="hero-section">
        <div className="container-modern">
          <div className="hero-content fade-in">
            <h1 className="hero-title">
              Gérez vos documents
              <span className="hero-gradient"> intelligemment</span>
            </h1>
            <p className="hero-description">
              DocuFlow simplifie la gestion de vos documents avec une plateforme 
              moderne, sécurisée et intuitive. Numérisez, organisez et partagez 
              vos documents en quelques clics.
            </p>
            
            <div className="hero-buttons">
              <Link to="/register" className="btn-modern btn-primary">
                <span>Commencer gratuitement</span>
                <span>→</span>
              </Link>
              <Link to="/login" className="btn-modern btn-secondary">
                <span>Se connecter</span>
              </Link>
            </div>

            {/* Stats */}
            <div className="hero-stats">
              <div className="stat-item">
                <div className="stat-number">10K+</div>
                <div className="stat-label">Utilisateurs actifs</div>
              </div>
              <div className="stat-item">
                <div className="stat-number">500K+</div>
                <div className="stat-label">Documents traités</div>
              </div>
              <div className="stat-item">
                <div className="stat-number">99.9%</div>
                <div className="stat-label">Disponibilité</div>
              </div>
            </div>
          </div>

          {/* Hero Image/Illustration */}
          <div className="hero-visual slide-in-right">
            <div className="visual-card glass">
              <div className="visual-icon">📄</div>
              <div className="visual-text">Documents sécurisés</div>
            </div>
            <div className="visual-card glass" style={{ animationDelay: '0.1s' }}>
              <div className="visual-icon">🔍</div>
              <div className="visual-text">Recherche intelligente</div>
            </div>
            <div className="visual-card glass" style={{ animationDelay: '0.2s' }}>
              <div className="visual-icon">☁️</div>
              <div className="visual-text">Cloud synchronisé</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section">
        <div className="container-modern">
          <h2 className="section-title">Fonctionnalités principales</h2>
          <p className="section-subtitle">
            Tout ce dont vous avez besoin pour gérer vos documents efficacement
          </p>

          <div className="features-grid">
            <div className="feature-card card-modern">
              <div className="feature-icon">📸</div>
              <h3 className="feature-title">Numérisation intelligente</h3>
              <p className="feature-description">
                Numérisez vos documents avec votre smartphone. 
                Reconnaissance OCR automatique pour extraire le texte.
              </p>
            </div>

            <div className="feature-card card-modern">
              <div className="feature-icon">🗂️</div>
              <h3 className="feature-title">Organisation automatique</h3>
              <p className="feature-description">
                Classement intelligent de vos documents par catégorie, 
                date et importance.
              </p>
            </div>

            <div className="feature-card card-modern">
              <div className="feature-icon">🔒</div>
              <h3 className="feature-title">Sécurité maximale</h3>
              <p className="feature-description">
                Chiffrement de bout en bout. Vos documents sont 
                protégés selon les normes bancaires.
              </p>
            </div>

            <div className="feature-card card-modern">
              <div className="feature-icon">👥</div>
              <h3 className="feature-title">Collaboration simple</h3>
              <p className="feature-description">
                Partagez et collaborez sur vos documents en temps réel 
                avec votre équipe.
              </p>
            </div>

            <div className="feature-card card-modern">
              <div className="feature-icon">🔍</div>
              <h3 className="feature-title">Recherche puissante</h3>
              <p className="feature-description">
                Trouvez n'importe quel document en quelques secondes 
                grâce à notre moteur de recherche avancé.
              </p>
            </div>

            <div className="feature-card card-modern">
              <div className="feature-icon">📊</div>
              <h3 className="feature-title">Tableaux de bord</h3>
              <p className="feature-description">
                Visualisez vos statistiques et suivez l'activité 
                de vos documents en temps réel.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="container-modern">
          <div className="cta-content glass">
            <h2 className="cta-title">Prêt à transformer votre gestion documentaire ?</h2>
            <p className="cta-description">
              Rejoignez des milliers d'utilisateurs qui font confiance à DocuFlow
            </p>
            <Link to="/register" className="btn-modern btn-primary btn-large">
              Créer un compte gratuitement
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer-modern">
        <div className="container-modern">
          <div className="footer-content">
            <div className="footer-brand">
              <h3>DocuFlow</h3>
              <p>La solution moderne pour gérer vos documents</p>
            </div>
            <div className="footer-links">
              <Link to="/login">Connexion</Link>
              <Link to="/register">Inscription</Link>
              <a href="#features">Fonctionnalités</a>
              <a href="#contact">Contact</a>
            </div>
          </div>
          <div className="footer-bottom">
            <p>&copy; 2025 DocuFlow. Tous droits réservés.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;