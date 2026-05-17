import React, { useState, useEffect, useRef } from 'react';
import { Modal, Button, Form, Badge } from 'react-bootstrap';

function ChatModal({ show, order, currentUser, onHide, onSendMessage }) {
  const [text, setText] = useState('');
  const chatBodyRef = useRef(null);

  useEffect(() => {
    // Scroll to bottom when messages update or modal opens
    if (chatBodyRef.current) {
      chatBodyRef.current.scrollTop = chatBodyRef.current.scrollHeight;
    }
  }, [order?.messages, show]);

  if (!order) return null;

  const messages = order.messages || [];

  const handleSend = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    onSendMessage(order.id, text.trim());
    setText('');
  };

  return (
    <Modal show={show} onHide={onHide} size="md" centered>
      <Modal.Header closeButton className="bg-light">
        <Modal.Title className="d-flex align-items-center gap-2">
          Chat: {order.eventName}
          <Badge bg="secondary" style={{ fontSize: '0.65em' }}>
            {order.status === 'assigned' ? 'Active' : order.status}
          </Badge>
        </Modal.Title>
      </Modal.Header>

      <Modal.Body
        ref={chatBodyRef}
        style={{ height: '400px', overflowY: 'auto', backgroundColor: '#f8f9fa' }}
        className="d-flex flex-column gap-3 p-4"
      >
        {messages.length === 0 && (
          <div className="text-center text-muted my-auto">
            <small>No messages yet. Send a message to start the conversation!</small>
          </div>
        )}

        {messages.map((msg, idx) => {
          const isMe = msg.sender === currentUser;
          const date = new Date(msg.timestamp);
          const timeString = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

          return (
            <div
              key={idx}
              className={`d-flex flex-column ${isMe ? 'align-items-end' : 'align-items-start'}`}
            >
              <div
                className={`px-3 py-2 rounded-3 shadow-sm ${isMe ? 'bg-primary text-white' : 'bg-white text-dark border'
                  }`}
                style={{ maxWidth: '85%' }}
              >
                <div style={{ wordBreak: 'break-word', fontSize: '0.95rem' }}>{msg.text}</div>
              </div>
              <div className="text-muted mt-1" style={{ fontSize: '0.7rem' }}>
                {isMe ? 'You' : msg.sender} • {timeString}
              </div>
            </div>
          );
        })}
      </Modal.Body>

      <Modal.Footer className="p-0 border-top-0">
        <Form onSubmit={handleSend} className="w-100 p-3 bg-light">
          <div className="d-flex gap-2">
            <Form.Control
              type="text"
              placeholder="Type a message..."
              value={text}
              onChange={(e) => setText(e.target.value)}
              autoFocus
            />
            <Button variant="primary" type="submit" disabled={!text.trim()}>
              Send
            </Button>
          </div>
        </Form>
      </Modal.Footer>
    </Modal>
  );
}

export default ChatModal;
