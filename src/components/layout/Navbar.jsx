import React from "react";
import { Container, Nav, Navbar, Offcanvas } from "react-bootstrap";
import { useLocation, useNavigate } from "react-router-dom";
import { signOut } from "../../utilities/firebase";
import { useAuth, useData } from "../../contexts/AppContext";
import "./Navbar.css";

const SignOutButton = () => {
  const navigate = useNavigate();

  async function signOutUser() {
    await signOut();
    navigate("/");
  }

  return (
    <button data-cy="sign-out" className="nav-button" onClick={signOutUser}>
      Sign out
    </button>
  );
};

const NavBar = () => {
  const { user } = useAuth();
  const { users } = useData();
  const location = useLocation();

  const numberOfUnread = (user && users?.[user.uid]?.unreadMessages?.length) || 0;

  return (
    <>
      <Navbar expand="false" className="bar navbar-expand-lg navbar-light">
        <Container fluid>
          <Navbar.Toggle aria-controls={`offcanvasNavbar`} />
          <Navbar.Brand className="logo" href="/allEvents">
            MatchPoint
          </Navbar.Brand>
          <Navbar.Offcanvas
            id={`offcanvasNavbar`}
            aria-labelledby={`offcanvasNavbarLabel`}
            placement="start"
            className="burger-menu"
          >
            <Offcanvas.Header closeButton>
              <Offcanvas.Title id={`offcanvasNavbarLabel`}>MatchPoint</Offcanvas.Title>
            </Offcanvas.Header>
            <Offcanvas.Body>
              <Nav className="justify-content-end flex-grow-1 pe-3">
                <Nav.Link
                  className={`nav-link-events ${
                    location.pathname === "/allEvents" ? "active" : ""
                  }`}
                  href="/allEvents"
                >
                  All Events
                </Nav.Link>
                <Nav.Link
                  className={`nav-link-inbox ${location.pathname === "/inbox" ? "active" : ""}`}
                  href="/inbox"
                >
                  Inbox
                  {numberOfUnread !== 0 ? (
                    <span className="number-of-unread">{numberOfUnread}</span>
                  ) : (
                    <span></span>
                  )}
                </Nav.Link>

                <Nav.Link
                  className={`nav-link-profile ${location.pathname === "/profile" ? "active" : ""}`}
                  href="/profile"
                >
                  Profile
                </Nav.Link>
              </Nav>
            </Offcanvas.Body>
          </Navbar.Offcanvas>
          <SignOutButton />
        </Container>
      </Navbar>
    </>
  );
};

export default NavBar;
