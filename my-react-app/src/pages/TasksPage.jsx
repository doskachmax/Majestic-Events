import React from 'react';
import { Container, Badge, ProgressBar, Card, Button } from 'react-bootstrap';
import EventWizard from '../components/EventWizard';
import OrganizerTodoList from '../components/OrganizerTodoList';
import { generateTasks } from '../stores/services';

function OrderCard({ order, onOpenChat }) {
  const total = order.tasks ? order.tasks.length : 0;
  const done = order.tasks ? order.tasks.filter((t) => t.completed).length : 0;
  const percent = total > 0 ? Math.round((done / total) * 100) : 0;

  return (
    <Card className="mb-3">
      <Card.Body>
        <div className="d-flex justify-content-between align-items-start mb-2">
          <div>
            <h5 className="mb-1">{order.eventName}</h5>
            <small className="text-muted">{order.eventDate}</small>
            {order.totalPrice && (
              <small className="text-success ms-2 fw-bold">${order.totalPrice}</small>
            )}
          </div>
          <div className="text-end">
            <Badge bg={
              order.status === 'assigned' ? 'primary' : 'secondary'
            }>
              {order.status === 'assigned'
                ? `Assigned to ${order.assignedTo}`
                : 'Waiting for organizer'}
            </Badge>
            {order.status === 'assigned' && (
              <div className="mt-2">
                <Button size="sm" variant="primary" onClick={() => onOpenChat(order.id)}>
                  Chat
                </Button>
              </div>
            )}
          </div>
        </div>
        {total > 0 && (
          <div className="mt-2">
            <small className="text-muted">{done} / {total} tasks done</small>
            <ProgressBar
              now={percent}
              variant="primary"
              label={`${percent}%`}
              className="mt-1"
            />
          </div>
        )}
      </Card.Body>
    </Card>
  );
}

function TasksPage({ user, role, clientOrders, organizerOrder, pendingCount, onOrderSubmit, onUpdateTasks, onCloseOrder, onShowLogin, onOpenChat }) {
  if (role === 'organizer') {
    return (
      <Container className="py-5" style={{ maxWidth: 700 }}>
        <div className="text-center mb-4">
          <h1>Organizer Dashboard</h1>
          <p className="text-muted">
            Manage tasks for upcoming events{' '}
            {pendingCount > 0 && (
              <Badge bg="danger">{pendingCount} in queue</Badge>
            )}
          </p>
        </div>
        <OrganizerTodoList
          order={organizerOrder}
          onUpdateTasks={(updatedTasks) =>
            organizerOrder && onUpdateTasks(organizerOrder.id, updatedTasks)
          }
          onCloseOrder={() =>
            organizerOrder && onCloseOrder(organizerOrder.id)
          }
          onOpenChat={() => 
            organizerOrder && onOpenChat(organizerOrder.id)
          }
        />
      </Container>
    );
  }

  if (role === 'client') {
    return (
      <Container className="py-5" style={{ maxWidth: 700 }}>
        {clientOrders.length > 0 && (
          <div className="mb-5">
            <div className="text-center mb-3">
              <h2>Your Active Orders</h2>
              <p className="text-muted">
                <Badge bg="info">{clientOrders.length}</Badge> active order{clientOrders.length !== 1 ? 's' : ''}
              </p>
            </div>
            {clientOrders.map((order) => (
              <OrderCard key={order.id} order={order} onOpenChat={onOpenChat} />
            ))}
          </div>
        )}

        <div className="text-center mb-4">
          <h2>{clientOrders.length > 0 ? 'Create Another Order' : 'Plan Your Event'}</h2>
          <p className="text-muted">Choose what you'd like for your celebration</p>
        </div>
        <EventWizard
          onSubmit={({ eventName, eventDate, selectedServices }) => {
            const generated = generateTasks(eventName, eventDate, selectedServices);
            onOrderSubmit(generated);
          }}
        />
      </Container>
    );
  }

  return (
    <Container className="py-5 text-center">
      <h2 className="text-muted">Please log in to continue</h2>
      <p className="text-muted">Sign in as a Client to plan an event or as an Organizer to manage tasks.</p>
      <Button
        variant="primary"
        size="lg"
        onClick={onShowLogin}
        style={{ background: 'var(--brand)', border: 'none' }}
      >
        Log In
      </Button>
    </Container>
  );
}

export default TasksPage;
