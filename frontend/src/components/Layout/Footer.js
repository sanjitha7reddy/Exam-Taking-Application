import React from 'react';
import { Container } from 'react-bootstrap';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer mt-auto">
      <Container>
        <div className="row align-items-center">
          <div className="col-md-6">
            <p className="mb-0">
              © {currentYear} ExamApp. All rights reserved.
            </p>
          </div>
          <div className="col-md-6 text-md-end">
            <p className="mb-0">
              Built with <i className="fas fa-heart text-danger"></i> by Students
            </p>
          </div>
        </div>
      </Container>
    </footer>
  );
};

export default Footer;