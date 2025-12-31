import Container from "react-bootstrap/Container";
import Nav from "react-bootstrap/Nav";
import Navbar from "react-bootstrap/Navbar";
import NavDropdown from "react-bootstrap/NavDropdown";
import { Link } from "react-router-dom";
import { FaUserCircle, FaSignOutAlt, FaHome, FaShieldAlt } from "react-icons/fa";
import dc from "../assets/dc.jpg";
import "./NavbarModern.css";

// eslint-disable-next-line react/prop-types
function NavigationBar({ username, role }) {
  const rawUser = localStorage.getItem("user");
  const storedUser = rawUser ? JSON.parse(rawUser) : {};
  const displayName = username || storedUser.name;
  const displayRole = role || storedUser.role;

  return (
    <Navbar expand="lg" className="modern-navbar" variant="dark">
      <Container>
        {/* LOGO */}
        <Navbar.Brand as={Link} to="/dashboard" className="brand-container">
          <img src={dc} alt="logo" className="brand-logo" />
          <span className="brand-title">DOCUFLOW</span>
        </Navbar.Brand>

        <Navbar.Toggle aria-controls="basic-navbar-nav" />

        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="me-auto nav-links">
            <Nav.Link as={Link} to="/dashboard" className="nav-item-modern">
              <FaHome className="icon" /> Dashboard
            </Nav.Link>

            <Nav.Link as={Link} to="/scandoc" className="nav-item-modern">
               documents
            </Nav.Link>

            <Nav.Link as={Link} to="/settings" className="nav-item-modern">
              ⚙️ Settings
            </Nav.Link>

            {displayRole === "admin" && (
              <Nav.Link as={Link} to="/admin" className="nav-item-modern">
                <FaShieldAlt className="icon" /> Admin
              </Nav.Link>
            )}

            <NavDropdown
              title={
                <span>
                  <FaUserCircle className="icon" /> Account
                </span>
              }
              id="basic-nav-dropdown"
            >
              <NavDropdown.Item disabled>
                👤 {displayName || "User"}
              </NavDropdown.Item>

              <NavDropdown.Divider />

              <NavDropdown.Item as={Link} to="/logout">
                <FaSignOutAlt /> Logout
              </NavDropdown.Item>
            </NavDropdown>
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}

export default NavigationBar;
