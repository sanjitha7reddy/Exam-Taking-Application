import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert } from 'react-bootstrap';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { VALIDATION_RULES, MESSAGES } from '../../utils/constants';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { login, error, clearError, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || '/dashboard';

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, from]);

  // Clear errors on mount
  useEffect(() => {
    clearError();
  }, [clearError]);

  const validateForm = () => {
    const newErrors = {};

   
    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!VALIDATION_RULES.EMAIL.PATTERN.test(formData.email)) {
      newErrors.email = VALIDATION_RULES.EMAIL.MESSAGE;
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

   
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      await login(formData);
      navigate(from, { replace: true });
    } catch (error) {
      console.error('Login error:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Container className="py-5">
      <Row className="justify-content-center">
    <Col md={6} lg={5}>
        <Card className="shadow-custom">
        <Card.Header className="text-center">
            <h3 className="mb-0">
            <i className="fas fa-sign-in-alt me-2"></i>
            Welcome Back
            </h3>
            <p className="mt-2 mb-0 text-light">Sign in to your account</p>
        </Card.Header>
        <Card.Body className="p-4">
            {error && (
                <Alert variant="danger" className="d-flex align-items-center">
                  <i className="fas fa-exclamation-triangle me-2"></i>
                  {error}
                </Alert>
              )}

              <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-3">
                  <Form.Label>
                    <i className="fas fa-envelope me-1"></i>
                    Email Address
                  </Form.Label>
                  <Form.Control
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Enter your email"
                    isInvalid={!!errors.email}
                    disabled={isSubmitting}
            />
            <Form.Control.Feedback type="invalid">
            {errors.email}
            </Form.Control.Feedback>
        </Form.Group>

        <Form.Group className="mb-4">
            <Form.Label>
            <i className="fas fa-lock me-1"></i>
            Password
            </Form.Label>
            <Form.Control
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            placeholder="Enter your password"
            isInvalid={!!errors.password}
            disabled={isSubmitting}
            />
                  <Form.Control.Feedback type="invalid">
                    {errors.password}
                  </Form.Control.Feedback>
                </Form.Group>

                <Button
                  variant="primary"
                  type="submit"
                  size="lg"
                  className="w-100 mb-3"
                  disabled={isSubmitting}
            >
                {isSubmitting ? (
                <>
                    <i className="fas fa-spinner fa-spin me-2"></i>
                    Signing In...
                </>
                ) : (
                <>
                    <i className="fas fa-sign-in-alt me-2"></i>
                    Sign In
                </>
                )}
            </Button>
            </Form>

            <div className="text-center">
            <p className="mb-0">
                Don't have an account?{' '}
                <Link to="/register" className="text-decoration-none fw-bold">
                Sign up here
                </Link>
            </p>
            </div>
            </Card.Body>
          </Card>

        
          <div className="text-center mt-3">
            <small className="text-muted">
              <i className="fas fa-info-circle me-1"></i>
              Demo: test@example.com / password123
            </small>
          </div>
        </Col>
      </Row>
    </Container>
  );
};

export default Login;