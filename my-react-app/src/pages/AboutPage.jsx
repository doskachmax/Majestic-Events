import React from 'react';
import { Container, Row, Col } from 'react-bootstrap';
import UserCard from '../components/UserCard';
import { teamMembers } from '../stores/team';

function AboutPage() {
  return (
    <Container className="py-5">
      <Row className="justify-content-center mb-5">
        <Col md={8}>
          <div className="text-center mb-4">
            <h1 className="section-heading">About Majestic Events</h1>
            <p className="section-sub">A dedicated team creating memorable events.</p>
          </div>
        </Col>
      </Row>

      <div className="text-center mb-4">
        <h2 className="section-heading">Meet Our Planners</h2>
      </div>

      <Row className="g-4 justify-content-center">
        {teamMembers.map((member, index) => (
          <Col xs={12} md={6} lg={4} key={index}>
            <UserCard {...member} />
          </Col>
        ))}
      </Row>
    </Container>
  );
}

export default AboutPage;
