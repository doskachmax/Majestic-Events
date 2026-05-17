import React, { useState } from 'react';
import { Container, Row, Col } from 'react-bootstrap';
import EventCard from '../components/EventCard';

function GalleryPage({ events }) {
  const [selectedIds, setSelectedIds] = useState([]);

  const toggleSelect = (index) => {
    setSelectedIds((prev) =>
      prev.includes(index)
        ? prev.filter((i) => i !== index)
        : [...prev, index]
    );
  };

  return (
    <Container className="py-5">
      <div className="text-center mb-5">
        <h1 className="section-heading">Our Previous Events</h1>
        <p className="section-sub">A glimpse into the magical moments we've created.</p>
      </div>

      <Row className="g-4 justify-content-center">
        {events.map((event, index) => (
          <Col xs={12} md={6} key={index}>
            <EventCard
              event={event}
              isSelected={selectedIds.includes(index)}
              onSelect={() => toggleSelect(index)}
            />
          </Col>
        ))}
      </Row>
    </Container>
  );
}

export default GalleryPage;
