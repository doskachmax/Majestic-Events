import React, { useState } from 'react';
import { Container, Card, Table, Badge, Nav, Button, Modal, ProgressBar, Form, ListGroup } from 'react-bootstrap';
import { ORDERS_KEY, USER_KEY, ACCOUNTS_KEY } from '../stores/constants';

function AdminPage({ orders, accounts, onDeleteOrder, onDeleteAccount, onChangeAccountRole, onUpdateTasks, onCloseOrder, onMigrateData }) {
  const [tab, setTab] = useState('orders');
  const [showRaw, setShowRaw] = useState(false);
  const [editingOrder, setEditingOrder] = useState(null);

  const statusBadge = (status) => {
    const map = { pending: 'secondary', assigned: 'primary', closed: 'success' };
    return <Badge bg={map[status] || 'dark'}>{status}</Badge>;
  };

  const roleBadge = (role) => {
    const map = { client: 'info', organizer: 'warning', admin: 'danger' };
    return <Badge bg={map[role] || 'dark'}>{role}</Badge>;
  };

  const rawData = {
    [ORDERS_KEY]: orders,
    [ACCOUNTS_KEY]: accounts,
    [USER_KEY]: JSON.parse(localStorage.getItem(USER_KEY) || '{}'),
  };

  const openOrder = orders.find((o) => o.id === editingOrder);

  const toggleTask = (taskId) => {
    if (!openOrder) return;
    const updated = openOrder.tasks.map((t) =>
      t.id === taskId ? { ...t, completed: !t.completed } : t
    );
    onUpdateTasks(openOrder.id, updated);
  };

  return (
    <Container className="py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h1 className="section-heading mb-1">Admin Panel</h1>
          <p className="text-muted mb-0">Manage all system data</p>
        </div>
        <div className="d-flex gap-2">
          {!!localStorage.getItem('accounts') && (
            <Button variant="warning" size="sm" onClick={onMigrateData}>
              Migrate Local Data to Cloud
            </Button>
          )}
          <Button variant="outline-secondary" size="sm" onClick={() => setShowRaw(true)}>
            Raw JSON
          </Button>
        </div>
      </div>

      <Nav variant="tabs" className="mb-4">
        <Nav.Item>
          <Nav.Link active={tab === 'orders'} onClick={() => setTab('orders')}>
            Orders <Badge bg="secondary" className="ms-1">{orders.length}</Badge>
          </Nav.Link>
        </Nav.Item>
        <Nav.Item>
          <Nav.Link active={tab === 'accounts'} onClick={() => setTab('accounts')}>
            Users <Badge bg="secondary" className="ms-1">{accounts.length}</Badge>
          </Nav.Link>
        </Nav.Item>
      </Nav>

      {/* Orders Table */}
      {tab === 'orders' && (
        <Card className="border-0 shadow-sm">
          <div className="table-responsive">
            <Table hover className="mb-0 align-middle">
              <thead className="table-light">
                <tr>
                  <th>ID</th>
                  <th>Event</th>
                  <th>Date</th>
                  <th>Client</th>
                  <th>Organizer</th>
                  <th>Status</th>
                  <th>Progress</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {orders.length === 0 && (
                  <tr>
                    <td colSpan={8} className="text-center text-muted py-4">No orders</td>
                  </tr>
                )}
                {orders.map((o) => {
                  const done = o.tasks ? o.tasks.filter((t) => t.completed).length : 0;
                  const total = o.tasks ? o.tasks.length : 0;
                  const percent = total > 0 ? Math.round((done / total) * 100) : 0;
                  return (
                    <tr key={o.id}>
                      <td><code className="small">{String(o.id).slice(-6)}</code></td>
                      <td>
                        <Button
                          variant="link"
                          className="p-0 text-start fw-bold text-decoration-none"
                          onClick={() => setEditingOrder(o.id)}
                        >
                          {o.eventName}
                        </Button>
                      </td>
                      <td>{o.eventDate}</td>
                      <td>{o.clientName || '—'}</td>
                      <td>{o.assignedTo || '—'}</td>
                      <td>{statusBadge(o.status)}</td>
                      <td style={{ minWidth: 120 }}>
                        <div className="d-flex align-items-center gap-2">
                          <ProgressBar
                            now={percent}
                            variant={o.status === 'closed' ? 'success' : 'primary'}
                            className="flex-grow-1"
                            style={{ height: 6 }}
                          />
                          <small className="text-muted">{done}/{total}</small>
                        </div>
                      </td>
                      <td>
                        <div className="d-flex gap-1">
                          <Button
                            variant="outline-primary"
                            size="sm"
                            onClick={() => setEditingOrder(o.id)}
                          >
                            Edit
                          </Button>
                          <Button
                            variant="outline-danger"
                            size="sm"
                            onClick={() => onDeleteOrder(o.id)}
                          >
                            Delete
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </Table>
          </div>
        </Card>
      )}

      {/* Accounts Table */}
      {tab === 'accounts' && (
        <Card className="border-0 shadow-sm">
          <div className="table-responsive">
            <Table hover className="mb-0 align-middle">
              <thead className="table-light">
                <tr>
                  <th>Username</th>
                  <th>Password Hash</th>
                  <th>Role</th>
                  <th>Registered</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {accounts.length === 0 && (
                  <tr>
                    <td colSpan={5} className="text-center text-muted py-4">No accounts</td>
                  </tr>
                )}
                {accounts.map((a, i) => (
                  <tr key={i}>
                    <td><strong>{a.username}</strong></td>
                    <td>
                      <code className="small" title={a.passwordHash}>
                        {a.passwordHash ? a.passwordHash.slice(0, 16) + '...' : '—'}
                      </code>
                    </td>
                    <td>
                      {a.username === 'admin' ? (
                        roleBadge(a.role)
                      ) : (
                        <Form.Select 
                          size="sm" 
                          value={a.role} 
                          onChange={(e) => onChangeAccountRole(a.username, e.target.value)}
                          style={{ minWidth: 110, padding: '0.25rem 0.5rem', fontSize: '0.875rem' }}
                        >
                          <option value="client">client</option>
                          <option value="organizer">organizer</option>
                          <option value="admin">admin</option>
                        </Form.Select>
                      )}
                    </td>
                    <td className="small text-muted">
                      {a.createdAt ? new Date(a.createdAt).toLocaleDateString() : '—'}
                    </td>
                    <td>
                      {a.username !== 'admin' && (
                        <Button
                          variant="outline-danger"
                          size="sm"
                          onClick={() => onDeleteAccount(a.username)}
                        >
                          Delete
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
        </Card>
      )}

      {/* Order Edit Modal */}
      <Modal show={!!openOrder} onHide={() => setEditingOrder(null)} size="lg">
        {openOrder && (() => {
          const done = openOrder.tasks.filter((t) => t.completed).length;
          const total = openOrder.tasks.length;
          const percent = total > 0 ? Math.round((done / total) * 100) : 0;
          const allDone = done === total && total > 0;

          return (
            <>
              <Modal.Header closeButton>
                <Modal.Title>{openOrder.eventName}</Modal.Title>
              </Modal.Header>
              <Modal.Body>
                <div className="d-flex gap-4 mb-3 flex-wrap">
                  <div>
                    <small className="text-muted d-block">Date</small>
                    <strong>{openOrder.eventDate}</strong>
                  </div>
                  <div>
                    <small className="text-muted d-block">Client</small>
                    <strong>{openOrder.clientName || '—'}</strong>
                  </div>
                  <div>
                    <small className="text-muted d-block">Organizer</small>
                    <strong>{openOrder.assignedTo || '—'}</strong>
                  </div>
                  <div>
                    <small className="text-muted d-block">Status</small>
                    {statusBadge(openOrder.status)}
                  </div>
                  <div>
                    <small className="text-muted d-block">Price</small>
                    <strong className="text-success">${openOrder.totalPrice || 0}</strong>
                  </div>
                </div>

                <div className="mb-3">
                  <div className="d-flex justify-content-between mb-1">
                    <small className="text-muted">Progress</small>
                    <small className="fw-bold">{percent}% ({done}/{total})</small>
                  </div>
                  <ProgressBar
                    now={percent}
                    variant={openOrder.status === 'closed' ? 'success' : 'primary'}
                  />
                </div>

                <ListGroup>
                  {openOrder.tasks.map((task) => (
                    <ListGroup.Item
                      key={task.id}
                      className="d-flex align-items-center justify-content-between"
                    >
                      <Form.Check
                        type="checkbox"
                        checked={task.completed}
                        onChange={() => toggleTask(task.id)}
                        disabled={openOrder.status === 'closed'}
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
                </ListGroup>
              </Modal.Body>
              <Modal.Footer>
                {allDone && openOrder.status !== 'closed' && (
                  <Button
                    variant="success"
                    onClick={() => {
                      onCloseOrder(openOrder.id);
                      setEditingOrder(null);
                    }}
                  >
                    Close Order
                  </Button>
                )}
                <Button variant="outline-secondary" onClick={() => setEditingOrder(null)}>
                  Done
                </Button>
              </Modal.Footer>
            </>
          );
        })()}
      </Modal>

      {/* Raw JSON Modal */}
      <Modal show={showRaw} onHide={() => setShowRaw(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Raw localStorage Data</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {Object.entries(rawData).map(([key, value]) => (
            <div key={key} className="mb-4">
              <h6>
                <code>{key}</code>
                <Badge bg="secondary" className="ms-2">
                  {Array.isArray(value) ? `${value.length} items` : 'object'}
                </Badge>
              </h6>
              <pre
                className="bg-dark text-light p-3 rounded small"
                style={{ maxHeight: 300, overflow: 'auto' }}
              >
                {JSON.stringify(value, null, 2)}
              </pre>
            </div>
          ))}
        </Modal.Body>
      </Modal>
    </Container>
  );
}

export default AdminPage;
