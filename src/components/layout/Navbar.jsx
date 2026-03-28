import React from "react";
import { Container, Nav, Navbar, Offcanvas } from "react-bootstrap";
import { NavLink, useNavigate } from "react-router-dom";
import { signOut } from "../../utils/firebase";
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

  const unreadCount = users?.[user.uid]?.unreadMessages?.length ?? 0;

  return (
    <>
      <Navbar expand="false" className="bar navbar-expand-lg navbar-light">
        <Container fluid>
          <Navbar.Toggle aria-controls={`offcanvasNavbar`} />
          <Navbar.Brand as={NavLink} to="/allEvents" className="logo">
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
                <Nav.Link as={NavLink} to="/allEvents" className="nav-link-events">
                  All Events
                </Nav.Link>
                <Nav.Link as={NavLink} to="/inbox" className="nav-link-inbox">
                  Inbox
                  {unreadCount > 0 ? (
                    <span className="number-of-unread">{unreadCount}</span>
                  ) : (
                    <span></span>
                  )}
                </Nav.Link>

                <Nav.Link as={NavLink} to="/profile" className="nav-link-profile">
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
