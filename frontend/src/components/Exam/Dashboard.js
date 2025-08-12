import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Alert } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { examAPI } from '../../services/api';
import Loading from '../Common/Loading';

const Dashboard = () => {
 const { user } = useAuth();
  const [recentResults, setRecentResults] = useState([]);
 const [examCount, setExamCount] = useState(0); 
 const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchRecentResults();
  }, []);

  const fetchRecentResults = async () => {
    try {
      setLoading(true);
  const response = await examAPI.getHistory();

  const results = Array.isArray(response.results) ? response.results : [];
      
setRecentResults(results.slice(0, 3));

    setExamCount(results.length);
} catch (error) {
    console.error('Error fetching exam history:', error);
setError('Failed to load exam history');
    setRecentResults([]);
    setExamCount(0);
} finally {
    setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

const getScoreColor = (percentage) => {
if (percentage >= 80) return 'success';
if (percentage >= 60) return 'warning';
return 'danger';
};

if (loading) {
return <Loading message="Loading dashboard..." />;
}

return (
<Container className="py-5">

<div className="mb-5">
<Row className="align-items-center">
    <Col>
    <h1 className="text-gradient mb-2">
        Welcome back, {user?.name}!
    </h1>
    <p className="lead text-muted mb-0">
        Ready to test your knowledge? Let's get started with your next exam.
    </p>
    </Col>
</Row>
</div>

{error && (
<Alert variant="danger" className="d-flex align-items-center mb-4">
    <i className="fas fa-exclamation-triangle me-2"></i>
    {error}
</Alert>
)}

<Row>

<Col lg={8}>
    <Card className="mb-4">
    <Card.Header>
        <h4 className="mb-0">
        <i className="fas fa-rocket me-2"></i>
        Quick Actions
        </h4>
    </Card.Header>
    <Card.Body>
        <Row>
        <Col md={6} className="mb-3">
            <div className="d-grid">
            <Button
                as={Link}
                to="/exam"
                variant="primary"
                size="lg"
                className="py-3"
            >
                <i className="fas fa-play-circle me-2"></i>
                Start New Exam
            </Button>
            </div>
        </Col>
        <Col md={6} className="mb-3">
            <div className="d-grid">
            <Button
                as={Link}
                to="/history"
                variant="outline-primary"
                size="lg"
                className="py-3"
                    >
                      <i className="fas fa-history me-2"></i>
                      View Exam History
                    </Button>
                  </div>
                </Col>
              </Row>
            </Card.Body>
          </Card>

      
          <Card>
            <Card.Header className="d-flex justify-content-between align-items-center">
              <h4 className="mb-0">
                <i className="fas fa-chart-line me-2"></i>
                Recent Exam Results
              </h4>
              {recentResults.length > 0 && (
                <Button
                  as={Link}
                  to="/history"
                  variant="outline-primary"
                  size="sm"
                >
                  View All
                </Button>
              )}
            </Card.Header>
            <Card.Body>
              {recentResults.length === 0 ? (
                <div className="text-center py-4">
                  <i className="fas fa-clipboard-list fa-3x text-muted mb-3"></i>
                  <h5 className="text-muted">No exam results yet</h5>
                  <p className="text-muted mb-4">
                    Take your first exam to see your results here.
                  </p>
                  <Button as={Link} to="/exam" variant="primary">
                    <i className="fas fa-play-circle me-2"></i>
                    Take Your First Exam
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  {recentResults.map((result, index) => (
                    <div key={result._id} className="border rounded p-3 mb-3">
                      <div className="d-flex justify-content-between align-items-center">
                        <div>
                          <h6 className="mb-1">
                            Exam #{recentResults.length - index}
                          </h6>
                          <small className="text-muted">
                            {formatDate(result.createdAt)}
                          </small>
                        </div>
                        <div className="text-end">
                          <span
                            className={`badge bg-${getScoreColor(result.percentage)} fs-6`}
                          >
                            {result.percentage}%
                          </span>
                          <div className="small text-muted mt-1">
                            {result.correctAnswers}/{result.totalQuestions} correct
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>
        <Col lg={4}>
          <Card className="mb-4">
            <Card.Header>
              <h5 className="mb-0">
                <i className="fas fa-user me-2"></i>
                Profile Overview
              </h5>
            </Card.Header>
            <Card.Body>
              <div className="text-center mb-3">
                <div
                  className="rounded-circle bg-primary text-white d-inline-flex align-items-center justify-content-center"
                  style={{ width: '60px', height: '60px', fontSize: '1.5rem' }}
                >
                  {user?.name?.charAt(0).toUpperCase()}
                </div>
                <h6 className="mt-2 mb-0">{user?.name}</h6>
                <small className="text-muted">{user?.email}</small>
              </div>

              <div className="row text-center">
                <div className="col-6">
                  <div className="stat-item">
                    <div className="stat-number text-primary">
                      {examCount} 
                    </div>
                    <div className="stat-label">Exams Taken</div>
                  </div>
                </div>
                <div className="col-6">
                  <div className="stat-item">
                    <div className="stat-number text-success">
                      {recentResults.length > 0
                        ? Math.round(
                            recentResults.reduce((acc, result) => acc + result.percentage, 0) /
                              recentResults.length
                          )
                        : 0}%
                    </div>
                    <div className="stat-label">Avg Score</div>
                  </div>
                </div>
              </div>

              <hr />

              <div className="d-grid">
                <Button
                  as={Link}
                  to="/profile"
                  variant="outline-primary"
                  size="sm"
                >
                  <i className="fas fa-user-cog me-2"></i>
                  Edit Profile
                </Button>
              </div>
            </Card.Body>
          </Card>

          <Card>
            <Card.Header>
              <h5 className="mb-0">
                <i className="fas fa-info-circle me-2"></i>
                Exam Instructions
              </h5>
            </Card.Header>
            <Card.Body>
              <ul className="list-unstyled mb-0">
                <li className="mb-2">
                  <i className="fas fa-check text-success me-2"></i>
                  Each exam contains 10 questions
                </li>
                <li className="mb-2">
                  <i className="fas fa-clock text-primary me-2"></i>
                  30 minutes time limit
                </li>
                <li className="mb-2">
                  <i className="fas fa-save text-info me-2"></i>
                  Auto-save every 30 seconds
                </li>
                <li className="mb-2">
                  <i className="fas fa-flag text-warning me-2"></i>
                  Mark questions for review
                </li>
                <li className="mb-0">
                  <i className="fas fa-paper-plane text-success me-2"></i>
                  Submit before time runs out
                </li>
              </ul>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default Dashboard;
