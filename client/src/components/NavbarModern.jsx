import Container from 'react-bootstrap/Container';
import Nav from 'react-bootstrap/Nav';
import Navbar from 'react-bootstrap/Navbar';
import NavDropdown from 'react-bootstrap/NavDropdown';
import { Link } from "react-router-dom";
import { FaUserCircle, FaSignOutAlt, FaHome } from "react-icons/fa";
import dc from "../assets/dc.jpg";
import "./NavbarModern.css"; // <-- nouveau CSS

// eslint-disable-next-line react/prop-types
function NavigationBar({ username }) {
  return (
    <Navbar expand="lg" className="modern-navbar" variant="dark">
      <Container>

        {/* LOGO */}
        <Navbar.Brand as={Link} to="/dashboard" className="brand-container">
          <img 
            src={dc}
            alt="logo"
            className="brand-logo"
          />
          <span className="brand-title">Démat App</span>
        </Navbar.Brand>

        <Navbar.Toggle aria-controls="basic-navbar-nav" className="toggle-btn" />

        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="me-auto nav-links">

            <Nav.Link as={Link} to="/dashboard" className="nav-item-modern">
              <FaHome className="icon"/> Dashboard
            </Nav.Link>
            <Nav.Link as={Link} to="/settings" className="nav-item-modern">
  ⚙️ Settings
</Nav.Link>


            <NavDropdown 
              title={<span><FaUserCircle className="icon" /> Account</span>}
              id="basic-nav-dropdown"
              className="dropdown-modern"
            >
              <NavDropdown.Item disabled className="dropdown-user">
                👤 {username}
              </NavDropdown.Item>

              <NavDropdown.Divider />

              <NavDropdown.Item as={Link} to="/logout" className="logout-item">
                <FaSignOutAlt className="icon logout-icon"/> Logout
              </NavDropdown.Item>
            </NavDropdown>

          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}

export default NavigationBar;
