import React from 'react';
import { Container, Card, Badge, ListGroup, Accordion, Button } from 'react-bootstrap';

function HistoryPage({ closedOrders, role, onOpenChat }) {
  if (!closedOrders || closedOrders.length === 0) {
    return (
      <Container className="py-5 text-center" style={{ maxWidth: 700 }}>
        <h1 className="mb-3">Completed Orders</h1>
        <Card>
          <Card.Body className="py-5">
            <h4 className="text-muted">No completed orders yet</h4>
            <p className="text-muted">Orders you close will appear here.</p>
          </Card.Body>
        </Card>
      </Container>
    );
  }

  return (
    <Container className="py-5" style={{ maxWidth: 700 }}>
      <div className="text-center mb-4">
        <h1>Completed Orders</h1>
        <p className="text-muted">
          <Badge bg="success">{closedOrders.length}</Badge> orders completed
        </p>
      </div>

      <Accordion>
        {closedOrders.map((order, index) => (
          <Accordion.Item eventKey={String(index)} key={order.id}>
            <Accordion.Header>
              <div className="d-flex justify-content-between align-items-center w-100 me-3">
                <div>
                  <strong>{order.eventName}</strong>
                  <small className="text-muted ms-2">{order.eventDate}</small>
                  {order.totalPrice && (
                    <small className="text-success ms-2 fw-bold">${order.totalPrice}</small>
                  )}
                </div>
                <div className="d-flex align-items-center gap-2">
                  <Badge bg="secondary">
                    {role === 'client' ? order.assignedTo : order.clientName}
                  </Badge>
                  <Button 
                    size="sm" 
                    variant="outline-primary" 
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenChat(order.id);
                    }}
                  >
                    Chat
                  </Button>
                </div>
              </div>
            </Accordion.Header>
            <Accordion.Body>
              <ListGroup variant="flush">
                {order.tasks.map((task) => (
                  <ListGroup.Item
                    key={task.id}
                    className="d-flex justify-content-between align-items-center"
                  >
                    <span style={{ textDecoration: 'line-through', color: '#999' }}>
                      {task.name}
                    </span>
                    <Badge bg={task.source === 'base' ? 'secondary' : 'info'}>
                      {task.source === 'base' ? 'Standard' : task.source}
                    </Badge>
                  </ListGroup.Item>
                ))}
              </ListGroup>
              <div className="text-end mt-2">
                <small className="text-muted">
                  {order.tasks.length} tasks completed
                </small>
              </div>
            </Accordion.Body>
          </Accordion.Item>
        ))}
      </Accordion>
    </Container>
  );
}

export default HistoryPage;
