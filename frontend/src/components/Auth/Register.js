import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { VALIDATION_RULES, MESSAGES } from '../../utils/constants';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { register, error, clearError, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    clearError();
  }, [clearError]);

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    } else if (formData.name.trim().length < VALIDATION_RULES.NAME.MIN_LENGTH) {
      newErrors.name = `Name must be at least ${VALIDATION_RULES.NAME.MIN_LENGTH} characters`;
    } else if (formData.name.trim().length > VALIDATION_RULES.NAME.MAX_LENGTH) {
      newErrors.name = `Name cannot exceed ${VALIDATION_RULES.NAME.MAX_LENGTH} characters`;
    } else if (!VALIDATION_RULES.NAME.PATTERN.test(formData.name.trim())) {
      newErrors.name = VALIDATION_RULES.NAME.MESSAGE;
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!VALIDATION_RULES.EMAIL.PATTERN.test(formData.email.trim())) {
      newErrors.email = VALIDATION_RULES.EMAIL.MESSAGE;
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < VALIDATION_RULES.PASSWORD.MIN_LENGTH) {
      newErrors.password = `Password must be at least ${VALIDATION_RULES.PASSWORD.MIN_LENGTH} characters`;
    } else if (!VALIDATION_RULES.PASSWORD.PATTERN.test(formData.password)) {
      newErrors.password = VALIDATION_RULES.PASSWORD.MESSAGE;
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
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
      await register({
        name: formData.name.trim(),
        email: formData.email.trim().toLowerCase(),
        password: formData.password
      });
      navigate('/dashboard', { replace: true });
    } catch (error) {
      console.error('Registration error:', error);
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
                <i className="fas fa-user-plus me-2"></i>
                Create Account
              </h3>
              <p className="mt-2 mb-0 text-light">Join us to start taking exams</p>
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
                    <i className="fas fa-user me-1"></i>
                    Full Name
                  </Form.Label>
                  <Form.Control
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                    isInvalid={!!errors.name}
                    disabled={isSubmitting}
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.name}
                  </Form.Control.Feedback>
                </Form.Group>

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

        <Form.Group className="mb-3">
            <Form.Label>
            <i className="fas fa-lock me-1"></i>
            Password
            </Form.Label>
            <Form.Control
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            placeholder="Create a password"
            isInvalid={!!errors.password}
            disabled={isSubmitting}
            />
            <Form.Control.Feedback type="invalid">
            {errors.password}
            </Form.Control.Feedback>
            <Form.Text className="text-muted">
            Password must contain uppercase, lowercase, and a number
            </Form.Text>
        </Form.Group>

        <Form.Group className="mb-4">
            <Form.Label>
            <i className="fas fa-lock me-1"></i>
            Confirm Password
            </Form.Label>
            <Form.Control
            type="password"
            name="confirmPassword"
            value={formData.confirmPassword}
            onChange={handleChange}
            placeholder="Confirm your password"
            isInvalid={!!errors.confirmPassword}
            disabled={isSubmitting}
            />
            <Form.Control.Feedback type="invalid">
            {errors.confirmPassword}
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
                Creating Account...
            </>
            ) : (
            <>
                <i className="fas fa-user-plus me-2"></i>
                Create Account
            </>
            )}
        </Button>
        </Form>

              <div className="text-center">
                <p className="mb-0">
                  Already have an account?{' '}
                  <Link to="/login" className="text-decoration-none fw-bold">
                    Sign in here
                  </Link>
                </p>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default Register;