import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation, Navigate } from 'react-router-dom';
import { Navbar, Nav, Container, Badge, NavDropdown, Button } from 'react-bootstrap';

function Navigation({ user, role, onShowLogin, onLogout }) {
  const location = useLocation();
  const p = location.pathname;
  const [expanded, setExpanded] = useState(false);
  const close = () => setExpanded(false);

  const initials = user
    ? user.split(' ').map((n) => n[0]).join('').toUpperCase()
    : '';

  return (
    <Navbar bg="dark" variant="dark" expand="lg" sticky="top" expanded={expanded} onToggle={() => setExpanded(!expanded)}>
      <Container>
        <Navbar.Brand as={Link} to="/" className="fw-bold">Majestic Events</Navbar.Brand>
        <Navbar.Toggle aria-controls="navbarNav" />
        <Navbar.Collapse id="navbarNav">
          <Nav className="ms-auto">
            {role === 'admin' ? (
              <>
                <Nav.Link as={Link} to="/admin" active={p === '/admin'} onClick={close}>Admin Panel</Nav.Link>
              </>
            ) : (
              <>
                <Nav.Link as={Link} to="/" active={p === '/'} onClick={close}>Home</Nav.Link>
                <Nav.Link as={Link} to="/about" active={p === '/about'} onClick={close}>About Us</Nav.Link>
                <Nav.Link as={Link} to="/gallery" active={p === '/gallery'} onClick={close}>Gallery</Nav.Link>
                {user && (
                  <Nav.Link as={Link} to="/tasks" active={p === '/tasks'} onClick={close}>
                    {role === 'organizer' ? 'Dashboard' : 'Plan Event'}
                  </Nav.Link>
                )}
                {user && (role === 'organizer' || role === 'client') && (
                  <Nav.Link as={Link} to="/history" active={p === '/history'} onClick={close}>
                    History
                  </Nav.Link>
                )}
              </>
            )}
          </Nav>

          {/* Auth area */}
          {user ? (
            <NavDropdown
              align="end"
              title={
                <span className="d-inline-flex align-items-center gap-2">
                  <span
                    className="d-inline-flex align-items-center justify-content-center rounded-circle text-white fw-bold"
                    style={{
                      width: 30, height: 30, fontSize: '0.75rem',
                      background: role === 'admin' ? '#dc3545' : role === 'organizer' ? '#ffc107' : 'var(--brand)',
                    }}
                  >
                    {initials}
                  </span>
                  <span className="text-white">{user}</span>
                </span>
              }
              className="ms-lg-3"
            >
              <NavDropdown.Header>
                Logged in as <Badge bg={role === 'admin' ? 'danger' : role === 'organizer' ? 'warning' : 'info'}>{role}</Badge>
              </NavDropdown.Header>
              <NavDropdown.Divider />
              <NavDropdown.Item onClick={() => { onLogout(); close(); }}>
                Log out
              </NavDropdown.Item>
            </NavDropdown>
          ) : (
            <Button
              variant="outline-light"
              size="sm"
              className="ms-lg-3"
              onClick={() => { onShowLogin(); close(); }}
            >
              Log In
            </Button>
          )}
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}

export default Navigation;