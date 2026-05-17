import React, { useState } from 'react';
import { Card, Form, Button, Badge, ButtonGroup, ListGroup } from 'react-bootstrap';
import { TASK_FILTERS } from '../stores/constants';

function OrganizerTodoList({ order, onUpdateTasks, onCloseOrder, onOpenChat }) {
  const [filter, setFilter] = useState('all');

  if (!order) {
    return (
      <Card>
        <Card.Body className="text-center py-5">
          <h4 className="text-muted">No orders yet</h4>
          <p className="text-muted">Waiting for a client to submit an event order...</p>
        </Card.Body>
      </Card>
    );
  }

  const toggleTask = (id) => {
    const updated = order.tasks.map((t) =>
      t.id === id ? { ...t, completed: !t.completed } : t
    );
    onUpdateTasks(updated);
  };

  const filteredTasks = order.tasks.filter((t) => {
    if (filter === 'pending') return !t.completed;
    if (filter === 'done') return t.completed;
    return true;
  });

  const completedCount = order.tasks.filter((t) => t.completed).length;
  const totalCount = order.tasks.length;

  return (
    <>
      <Card className="mb-3 bg-light">
        <Card.Body>
          <div className="d-flex justify-content-between align-items-start">
            <div>
              <h5 className="mb-1">{order.eventName}</h5>
              <small className="text-muted">Date: {order.eventDate}</small>
              {order.totalPrice && (
                <small className="text-success ms-2 fw-bold">${order.totalPrice}</small>
              )}
              {order.clientName && (
                <small className="text-muted d-block">Client: {order.clientName}</small>
              )}
            </div>
            <div>
              <Button variant="primary" size="sm" onClick={onOpenChat}>
                Chat
              </Button>
            </div>
          </div>
          <div className="mt-2">
            <Badge bg={completedCount === totalCount ? 'success' : 'primary'}>
              {completedCount} / {totalCount} done
            </Badge>
          </div>
        </Card.Body>
      </Card>

      <ButtonGroup className="w-100 mb-3">
        {TASK_FILTERS.map((f) => (
          <Button
            key={f.key}
            variant={filter === f.key ? 'primary' : 'outline-primary'}
            onClick={() => setFilter(f.key)}
          >
            {f.label}
          </Button>
        ))}
      </ButtonGroup>

      <ListGroup>
        {filteredTasks.map((task) => (
          <ListGroup.Item
            key={task.id}
            className="d-flex align-items-center justify-content-between"
          >
            <Form.Check
              type="checkbox"
              checked={task.completed}
              onChange={() => toggleTask(task.id)}
              label={
                <span style={{
                  textDecoration: task.completed ? 'line-through' : 'none',
                  color: task.completed ? '#999' : '#333',
                }}>
                  {task.name}
                </span>
              }
            />
            <Badge bg={task.source === 'base' ? 'secondary' : 'info'}>
              {task.source === 'base' ? 'Standard' : task.source}
            </Badge>
          </ListGroup.Item>
        ))}
        {filteredTasks.length === 0 && (
          <ListGroup.Item className="text-center text-muted">
            No tasks to show
          </ListGroup.Item>
        )}
      </ListGroup>

      {completedCount === totalCount && totalCount > 0 && (
        <div className="text-center mt-4">
          <Button variant="success" size="lg" onClick={onCloseOrder}>
            Close Order
          </Button>
        </div>
      )}
    </>
  );
}

export default OrganizerTodoList;
