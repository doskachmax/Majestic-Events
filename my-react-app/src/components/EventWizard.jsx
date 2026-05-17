import React, { useState } from 'react';
import { Card, Button, Form, Row, Col, Badge, ListGroup } from 'react-bootstrap';
import { EVENT_TYPES, SERVICES } from '../stores/services';

function EventWizard({ onSubmit }) {
  const [step, setStep] = useState(1);
  const [eventName, setEventName] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [eventType, setEventType] = useState('');
  const [selectedServices, setSelectedServices] = useState([]);

  const toggleService = (id) => {
    setSelectedServices((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  };

  const canNext = () => {
    if (step === 1) return eventName.trim() && eventDate && eventType;
    if (step === 2) return selectedServices.length > 0;
    return true;
  };

  const handleSubmit = () => {
    onSubmit({ eventName: eventName.trim(), eventDate, eventType, selectedServices });
    setStep(1);
    setEventName('');
    setEventDate('');
    setEventType('');
    setSelectedServices([]);
  };

  const categories = [...new Set(SERVICES.map((s) => s.category))];

  return (
    <Card>
      <Card.Header className="text-center">
        <small className="text-muted">Step {step} of 3</small>
        <div className="d-flex justify-content-center gap-2 mt-2">
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              style={{
                width: 40, height: 6, borderRadius: 3,
                background: s <= step ? '#0d6efd' : '#dee2e6',
              }}
            />
          ))}
        </div>
      </Card.Header>
      <Card.Body>
        {step === 1 && (
          <>
            <h3 className="mb-4">Tell us about your event</h3>
            <Form.Group className="mb-3">
              <Form.Label>Event Name</Form.Label>
              <Form.Control
                type="text"
                placeholder="e.g. Smith Wedding"
                value={eventName}
                onChange={(e) => setEventName(e.target.value)}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Event Date</Form.Label>
              <Form.Control
                type="date"
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Event Type</Form.Label>
              <div className="d-flex gap-2 flex-wrap">
                {EVENT_TYPES.map((t) => (
                  <Button
                    key={t.key}
                    variant={eventType === t.key ? 'primary' : 'outline-primary'}
                    onClick={() => setEventType(t.key)}
                  >
                    {t.label}
                  </Button>
                ))}
              </div>
            </Form.Group>
          </>
        )}

        {step === 2 && (
          <>
            <h3 className="mb-4">Choose services</h3>
            {categories.map((cat) => (
              <div key={cat} className="mb-4">
                <h6 className="text-muted mb-2">{cat}</h6>
                <Row className="g-2">
                  {SERVICES.filter((s) => s.category === cat).map((service) => {
                    const selected = selectedServices.includes(service.id);
                    return (
                      <Col xs={12} md={6} key={service.id}>
                        <Card
                          onClick={() => toggleService(service.id)}
                          style={{
                            cursor: 'pointer',
                            border: selected ? '2px solid #0d6efd' : '1px solid #dee2e6',
                            background: selected ? '#e7f1ff' : '#fff',
                          }}
                        >
                          <Card.Body className="py-2 px-3">
                              <div className="d-flex justify-content-between align-items-center">
                                <div>
                                  <strong>{service.name}</strong> <span className="text-secondary ms-2">${service.price}</span>
                                  <br />
                                  <small className="text-muted">{service.description}</small>
                                </div>
                              {selected && (
                                <Badge bg="primary" className="ms-2">
                                  ✓
                                </Badge>
                              )}
                            </div>
                          </Card.Body>
                        </Card>
                      </Col>
                    );
                  })}
                </Row>
              </div>
            ))}
          </>
        )}

        {step === 3 && (
          <>
            <h3 className="mb-4">Review your order</h3>
            <Card className="mb-3 bg-light">
              <Card.Body>
                <p className="mb-1"><strong>Event:</strong> {eventName}</p>
                <p className="mb-1"><strong>Date:</strong> {eventDate}</p>
                <p className="mb-0">
                  <strong>Type:</strong>{' '}
                  {EVENT_TYPES.find((t) => t.key === eventType)?.label}
                </p>
              </Card.Body>
            </Card>
            <h6 className="text-muted mb-2">Selected Services</h6>
            <ListGroup className="mb-3">
              {selectedServices.map((sId) => {
                const service = SERVICES.find((s) => s.id === sId);
                return (
                  <ListGroup.Item key={sId} className="d-flex justify-content-between align-items-center">
                    <div>
                      <strong>{service.name}</strong>
                      <br />
                      <small className="text-muted">{service.description}</small>
                    </div>
                    <div>
                      <span className="me-3 fw-bold">${service.price}</span>
                      <Badge bg="secondary">{service.category}</Badge>
                    </div>
                  </ListGroup.Item>
                );
              })}
            </ListGroup>
            <div className="d-flex justify-content-between align-items-center mb-3 p-3 bg-white border rounded shadow-sm">
               <h5 className="mb-0">Estimated Total Cost</h5>
               <h4 className="mb-0 text-success">
                 ${selectedServices.reduce((sum, sId) => {
                   const service = SERVICES.find((s) => s.id === sId);
                   return sum + (service ? service.price : 0);
                 }, 0)}
               </h4>
            </div>
          </>
        )}
      </Card.Body>
      <Card.Footer className="d-flex justify-content-between">
        {step > 1 ? (
          <Button variant="outline-secondary" onClick={() => setStep(step - 1)}>
            Back
          </Button>
        ) : (
          <div />
        )}
        {step < 3 ? (
          <Button variant="primary" disabled={!canNext()} onClick={() => setStep(step + 1)}>
            Next
          </Button>
        ) : (
          <Button variant="success" onClick={handleSubmit}>
            Submit Order
          </Button>
        )}
      </Card.Footer>
    </Card>
  );
}

export default EventWizard;
