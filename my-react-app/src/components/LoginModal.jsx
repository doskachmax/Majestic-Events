import React, { useState } from 'react';
import { Modal, Form, Button, ButtonGroup, Alert, Nav } from 'react-bootstrap';

function LoginModal({ show, onHide, onLogin, onRegister, onGoogleLogin, error }) {
  const [tab, setTab] = useState('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('client');

  const reset = () => {
    setUsername('');
    setPassword('');
    setRole('client');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) return;

    if (tab === 'login') {
      onLogin(username.trim(), password);
    } else {
      onRegister(username.trim(), password, role);
    }
  };

  const handleTabSwitch = (t) => {
    setTab(t);
    reset();
  };

  return (
    <Modal show={show} onHide={onHide} centered>
      <Modal.Header closeButton>
        <Modal.Title>Welcome</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Nav variant="pills" className="mb-4 justify-content-center">
          <Nav.Item>
            <Nav.Link active={tab === 'login'} onClick={() => handleTabSwitch('login')}>
              Log In
            </Nav.Link>
          </Nav.Item>
          <Nav.Item>
            <Nav.Link active={tab === 'register'} onClick={() => handleTabSwitch('register')}>
              Register
            </Nav.Link>
          </Nav.Item>
        </Nav>

        {error && <Alert variant="danger" className="py-2">{error}</Alert>}

        <Form onSubmit={handleSubmit}>
          <Form.Group className="mb-3">
            <Form.Label>Username</Form.Label>
            <Form.Control
              type="text"
              placeholder="Enter username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              autoFocus
            />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label>Password</Form.Label>
            <Form.Control
              type="password"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </Form.Group>

          {tab === 'register' && (
            <Form.Group className="mb-3">
              <Form.Label>Role</Form.Label>
              <ButtonGroup className="w-100">
                <Button
                  variant={role === 'client' ? 'info' : 'outline-info'}
                  onClick={() => setRole('client')}
                >
                  Client
                </Button>
                <Button
                  variant={role === 'organizer' ? 'warning' : 'outline-warning'}
                  onClick={() => setRole('organizer')}
                >
                  Organizer
                </Button>
              </ButtonGroup>
            </Form.Group>
          )}

          <Button
            type="submit"
            className="w-100 mt-2"
            size="lg"
            style={{ background: 'var(--brand)', border: 'none' }}
          >
            {tab === 'login' ? 'Log In' : 'Create Account'}
          </Button>

          <hr className="my-4" />
          
          <Button
            variant="outline-danger"
            className="w-100 fw-semibold"
            size="lg"
            onClick={onGoogleLogin}
            type="button"
          >
            Continue with Google
          </Button>
        </Form>
      </Modal.Body>
    </Modal>
  );
}

export default LoginModal;
