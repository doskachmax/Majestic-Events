import React from 'react';
import { Card, Badge } from 'react-bootstrap';

function EventCard({ event, isSelected, onSelect }) {
  return (
    <Card
      className="gallery-card h-100"
      onClick={onSelect}
      style={{
        cursor: 'pointer',
        border: isSelected ? '2px solid #0d6efd' : '',
      }}
    >
      <div style={{ position: 'relative' }}>
        <Card.Img variant="top" src={event.image} alt={event.title} />
        {isSelected && (
          <span
            style={{
              position: 'absolute',
              top: '10px',
              right: '10px',
              background: '#0d6efd',
              color: '#fff',
              borderRadius: '50%',
              width: '32px',
              height: '32px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '18px',
            }}
          >
            ✓
          </span>
        )}
      </div>
      <Card.Body>
        <Badge bg="primary" className="mb-2">{event.type}</Badge>
        <Card.Title as="h4">{event.title}</Card.Title>
        <Card.Subtitle className="mb-2 text-muted">{event.location}</Card.Subtitle>
        <Card.Text>{event.description}</Card.Text>
      </Card.Body>
    </Card>
  );
}

export default EventCard;
