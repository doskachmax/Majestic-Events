import React from 'react';
import { Container, Card, Alert, Button } from 'react-bootstrap';

function HomePage({ user, onShowLogin }) {
  return (
    <Container className="py-5 text-center">
      {!user && (
        <Alert variant="info" className="d-flex flex-column flex-md-row align-items-center justify-content-between gap-3 mb-4 p-4 text-start">
          <div>
            <strong>Want to plan your event with us?</strong>
            <p className="mb-0 mt-1 text-muted">
              Log in or create an account to submit an event order and track it from start to finish.
            </p>
          </div>
          <Button variant="primary" className="flex-shrink-0" onClick={onShowLogin}>
            Log In / Register
          </Button>
        </Alert>
      )}

      <Card>
        <Card.Body className="p-5">
          <h1>Welcome to Majestic Events</h1>
          <p className="mt-3">
            We are a simple event organizing company. We help you plan your special day with minimal stress.
          </p>
        </Card.Body>
      </Card>
    </Container>
  );
}

export default HomePage;
