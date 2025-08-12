import React, { useState } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert } from 'react-bootstrap';
import { useAuth } from '../../context/AuthContext';
import { VALIDATION_RULES } from '../../utils/constants';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || ''
  });
  const [errors, setErrors] = useState({});
  const [isEditing, setIsEditing] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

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

  const handleEdit = () => {
    setIsEditing(true);
    setSuccessMessage('');
    setErrors({});
  };

  const handleCancel = () => {
    setFormData({
      name: user?.name || '',
      email: user?.email || ''
    });
    setIsEditing(false);
    setErrors({});
    setSuccessMessage('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
     
      const updatedUser = {
        ...user,
        name: formData.name.trim(),
        email: formData.email.trim().toLowerCase()
      };
      
      updateUser(updatedUser);
      setIsEditing(false);
      setSuccessMessage('Profile updated successfully!');
      
     
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (error) {
      console.error('Profile update error:', error);
      setErrors({ submit: 'Failed to update profile. Please try again.' });
} finally {
setIsSubmitting(false);
}
};

return (
<Container className="py-5">
<Row className="justify-content-center">
<Col md={8} lg={6}>
    <Card className="shadow-custom">
    <Card.Header className="text-center">
        <h3 className="mb-0">
        <i className="fas fa-user-cog me-2"></i>
        My Profile
        </h3>
        <p className="mt-2 mb-0 text-light">Manage your account information</p>
    </Card.Header>
    <Card.Body className="p-4">
        {successMessage && (
        <Alert variant="success" className="d-flex align-items-center">
            <i className="fas fa-check-circle me-2"></i>
            {successMessage}
        </Alert>
        )}

        {errors.submit && (
        <Alert variant="danger" className="d-flex align-items-center">
            <i className="fas fa-exclamation-triangle me-2"></i>
            {errors.submit}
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
            disabled={!isEditing || isSubmitting}
            />
            <Form.Control.Feedback type="invalid">
            {errors.name}
            </Form.Control.Feedback>
        </Form.Group>

        <Form.Group className="mb-4">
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
            disabled={true} 
            />
            <Form.Control.Feedback type="invalid">
            {errors.email}
            </Form.Control.Feedback>
            <Form.Text className="text-muted">
            Email cannot be changed for security reasons
            </Form.Text>
        </Form.Group>

        <div className="d-flex gap-2">
            {!isEditing ? (
            <Button
                variant="primary"
                onClick={handleEdit}
                className="flex-fill"
            >
                <i className="fas fa-edit me-2"></i>
                Edit Profile
            </Button>
            ) : (
            <>
                <Button
                variant="success"
                type="submit"
                disabled={isSubmitting}
                className="flex-fill"
                >
                {isSubmitting ? (
                    <>
                    <i className="fas fa-spinner fa-spin me-2"></i>
                    Saving...
                    </>
                ) : (
                    <>
                    <i className="fas fa-save me-2"></i>
                    Save Changes
                    </>
                )}
                </Button>
                <Button
                variant="secondary"
                onClick={handleCancel}
                disabled={isSubmitting}
                className="flex-fill"
                >
                <i className="fas fa-times me-2"></i>
                Cancel
                </Button>
            </>
            )}
        </div>
        </Form>

    
        <hr className="my-4" />
        <div className="row text-center">
        <div className="col-4">
            <div className="stat-item">
            <div className="stat-number">{user?.examAttempts || 0}</div>
            <div className="stat-label">Exams Taken</div>
            </div>
        </div>
        <div className="col-4">
            <div className="stat-item">
            <div className="stat-number text-success">Active</div>
            <div className="stat-label">Account Status</div>
                  </div>
                </div>
                <div className="col-4">
                  <div className="stat-item">
                    <div className="stat-number text-info">{user?.role || 'Student'}</div>
                    <div className="stat-label">Role</div>
                  </div>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default Profile;