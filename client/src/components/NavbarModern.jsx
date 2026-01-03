import Container from "react-bootstrap/Container";
import Nav from "react-bootstrap/Nav";
import Navbar from "react-bootstrap/Navbar";
import NavDropdown from "react-bootstrap/NavDropdown";
import { Link } from "react-router-dom";
import { FaUserCircle, FaSignOutAlt, FaHome, FaShieldAlt, FaCog } from "react-icons/fa";
import dc from "../assets/dc.jpg";
import "./NavbarModern.css";

function NavigationBar({ username, role }) {
  const rawUser = localStorage.getItem("user");
  const storedUser = rawUser ? JSON.parse(rawUser) : {};
  const displayName = username || storedUser.name;
  const displayRole = role || storedUser.role;

  return (
    <Navbar expand="lg" className="modern-navbar" sticky="top">
      <Container className="navbar-container">
        {/* LOGO */}
        <Navbar.Brand as={Link} to="/dashboard" className="brand-container">
          <img src={dc} alt="logo" className="brand-logo" />
          <span className="brand-title">DOCUFLOW</span>
        </Navbar.Brand>

        <Navbar.Toggle aria-controls="basic-navbar-nav" className="navbar-toggle-btn" />

        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="ms-auto nav-links">
            <Nav.Link as={Link} to="/dashboard" className="nav-item-modern">
              <FaHome className="icon" />
              <span>Dashboard</span>
            </Nav.Link>

            <Nav.Link as={Link} to="/scandoc" className="nav-item-modern">
              <span className="icon">📁</span>
              <span>Documents</span>
            </Nav.Link>

            {displayRole === "admin" && (
              <Nav.Link as={Link} to="/admin" className="nav-item-modern admin-link">
                <FaShieldAlt className="icon" />
                <span>Admin</span>
              </Nav.Link>
            )}

            <NavDropdown
              title={
                <span className="profile-dropdown-title">
                  <FaUserCircle className="icon" />
                  <span>{displayName || "Profil"}</span>
                </span>
              }
              id="basic-nav-dropdown"
              className="profile-dropdown"
            >
              <NavDropdown.Item disabled className="dropdown-header">
                👤 {displayName || "Utilisateur"}
              </NavDropdown.Item>
              {displayRole && (
                <NavDropdown.Item disabled className="dropdown-role">
                  Rôle: <strong>{displayRole}</strong>
                </NavDropdown.Item>
              )}

              <NavDropdown.Divider />

              <NavDropdown.Item as={Link} to="/settings" className="dropdown-item">
                <FaCog className="icon" /> Paramètres
              </NavDropdown.Item>

              <NavDropdown.Item as={Link} to="/logout" className="dropdown-item logout-item">
                <FaSignOutAlt className="icon" /> Déconnexion
              </NavDropdown.Item>
            </NavDropdown>
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}

export default NavigationBar;
