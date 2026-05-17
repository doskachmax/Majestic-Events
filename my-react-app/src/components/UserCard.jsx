import React, { useState } from 'react';
import { Card, Button, Modal } from 'react-bootstrap';

function UserCard({ name, age, city }) {
  const [show, setShow] = useState(false);
  const handleClose = () => setShow(false);
  const handleShow = () => setShow(true);

  const initials = name.split(' ').map((n) => n[0]).join('').toUpperCase();

  return (
    <Card className="team-card h-100">
      <Card.Body className="d-flex flex-column text-center">
        <div
          className="team-avatar"
          style={{ background: 'var(--brand)' }}
        >
          {initials}
        </div>
        <Card.Title as="h5">{name}</Card.Title>
        <Card.Text className="text-muted">Senior Planner</Card.Text>
        <div className="mt-3 mb-4 text-start">
          <p className="mb-1"><small className="text-muted">Experience:</small> {age} years</p>
          <p className="mb-0"><small className="text-muted">Location:</small> {city}</p>
        </div>
        <div className="mt-auto">
          <Button variant="outline-primary" size="sm" onClick={handleShow}>
            Contact
          </Button>

          <Modal show={show} onHide={handleClose} centered>
            <Modal.Header closeButton>
              <Modal.Title>{name}</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              Hi! I'm {name}, your event planner from {city}. With {age} years of experience, I'll make sure your event is unforgettable.
            </Modal.Body>
            <Modal.Footer>
              <Button variant="secondary" onClick={handleClose}>
                Close
              </Button>
            </Modal.Footer>
          </Modal>
        </div>
      </Card.Body>
    </Card>
  );
}

export default UserCard;
