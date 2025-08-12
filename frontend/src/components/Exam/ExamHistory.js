import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Button, Alert, Badge } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import  {examAPI } from '../../services/api';
import Loading from '../Common/Loading';

const ExamHistory = () => {
  const [examHistory, setExamHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [stats, setStats] = useState({
    totalExams: 0,
    averageScore: 0,
    bestScore: 0,
    totalTimeSpent: 0
  });

  useEffect(() => {
    fetchExamHistory();
  }, []);

  const fetchExamHistory = async () => {
    try {
      setLoading(true);
      const response = await examAPI.getHistory();
      const results = response.results || [];
      
      setExamHistory(results);
      calculateStats(results);
    } catch (error) {
      console.error('Error fetching exam history:', error);
      setError('Failed to load exam history. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (results) => {
    if (results.length === 0) {
      setStats({
        totalExams: 0,
        averageScore: 0,
        bestScore: 0,
        totalTimeSpent: 0
      });
      return;
    }

    const totalScore = results.reduce((sum, result) => sum + result.percentage, 0);
    const averageScore = Math.round(totalScore / results.length);
    const bestScore = Math.max(...results.map(result => result.percentage));
    const totalTimeSpent = results.reduce((sum, result) => sum + result.duration, 0);

    setStats({
      totalExams: results.length,
      averageScore,
      bestScore,
      totalTimeSpent
    });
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

  const formatTime = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  };

  const getScoreColor = (percentage) => {
    if (percentage >= 80) return 'success';
    if (percentage >= 60) return 'warning';
    return 'danger';
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      completed: { bg: 'success', text: 'Completed' },
      submitted: { bg: 'primary', text: 'Submitted' },
      timeout: { bg: 'warning', text: 'Time Out' }
    };

    const config = statusConfig[status] || { bg: 'secondary', text: status };
    return <Badge bg={config.bg}>{config.text}</Badge>;
  };

  if (loading) {
    return <Loading message="Loading exam history..." />;
  }

  return (
    <Container className="py-5">
      
      <Row className="mb-4">
        <Col>
          <div className="d-flex justify-content-between align-items-center">
            <div>
            <h2 className="text-gradient mb-2">
            <i className="fas fa-history me-2"></i>
            Exam History
            </h2>
            <p className="text-muted mb-0">
            Track your progress and review past performance
            </p>
        </div>
        <Button as={Link} to="/exam" variant="primary">
            <i className="fas fa-plus me-2"></i>
            New Exam
        </Button>
        </div>
    </Col>
    </Row>

      {error && (
        <Alert variant="danger" className="mb-4">
          <i className="fas fa-exclamation-triangle me-2"></i>
          {error}
        </Alert>
      )}

   
      <Row className="mb-4">
        <Col lg={3} md={6} className="mb-3">
          <Card className="text-center h-100">
            <Card.Body>
              <i className="fas fa-file-alt fa-2x text-primary mb-2"></i>
              <h4 className="text-primary mb-1">{stats.totalExams}</h4>
              <p className="text-muted mb-0 small">Total Exams</p>
            </Card.Body>
          </Card>
        </Col>
        <Col lg={3} md={6} className="mb-3">
          <Card className="text-center h-100">
            <Card.Body>
              <i className="fas fa-chart-line fa-2x text-success mb-2"></i>
              <h4 className="text-success mb-1">{stats.averageScore}%</h4>
              <p className="text-muted mb-0 small">Average Score</p>
            </Card.Body>
          </Card>
        </Col>
        <Col lg={3} md={6} className="mb-3">
          <Card className="text-center h-100">
            <Card.Body>
            <i className="fas fa-trophy fa-2x text-warning mb-2"></i>
            <h4 className="text-warning mb-1">{stats.bestScore}%</h4>
            <p className="text-muted mb-0 small">Best Score</p>
        </Card.Body>
        </Card>
    </Col>
    <Col lg={3} md={6} className="mb-3">
        <Card className="text-center h-100">
        <Card.Body>
            <i className="fas fa-clock fa-2x text-info mb-2"></i>
              <h4 className="text-info mb-1">{formatTime(stats.totalTimeSpent)}</h4>
              <p className="text-muted mb-0 small">Time Spent</p>
            </Card.Body>
          </Card>
        </Col>
      </Row>

    
      <Row>
        <Col>
          <Card>
            <Card.Header>
              <h5 className="mb-0">
                <i className="fas fa-list me-2"></i>
                Recent Exams
              </h5>
            </Card.Header>
            <Card.Body className="p-0">
              {examHistory.length === 0 ? (
                <div className="text-center py-5">
                  <i className="fas fa-clipboard-list fa-3x text-muted mb-3"></i>
                  <h5 className="text-muted">No exam history found</h5>
                  <p className="text-muted mb-4">
                    You haven't taken any exams yet. Start your first exam to see your progress here.
                  </p>
                  <Button as={Link} to="/exam" variant="primary">
                    <i className="fas fa-play-circle me-2"></i>
                    Take Your First Exam
                  </Button>
                </div>
              ) : (
                <>
            
                <div className="d-none d-md-block">
                <Table responsive hover className="mb-0">
                    <thead className="table-light">
                    <tr>
                        <th>#</th>
                        <th>Date & Time</th>
                        <th>Questions</th>
                        <th>Score</th>
                        <th>Time Taken</th>
                    <th>Status</th>
                    <th>Action</th>
                </tr>
                </thead>
                <tbody>
                {examHistory.map((exam, index) => (
                    <tr key={exam._id}>
                        <td className="fw-bold">{examHistory.length - index}</td>
                        <td>
                            <div>
                            {formatDate(exam.createdAt)}
                            </div>
                        </td>
                        <td>
                            <div>
                            <span className="text-success fw-bold">{exam.correctAnswers}</span>
                            <span className="text-muted mx-1">/</span>
                            <span>{exam.totalQuestions}</span>
                            </div>
                            <small className="text-muted">
                            {exam.incorrectAnswers} wrong, {exam.unansweredQuestions} skipped
                            </small>
                        </td>
                        <td>
                            <Badge bg={getScoreColor(exam.percentage)} className="fs-6">
                            {exam.percentage}%
                            </Badge>
                        </td>
                        <td>{formatTime(exam.duration)}</td>
                        <td>{getStatusBadge(exam.status)}</td>
                        <td>
                            <Button
                            as={Link}
                            to={`/exam/result/${exam._id}`}
                            variant="outline-primary"
                            size="sm"
                            >
                            <i className="fas fa-eye me-1"></i>
                            View
                            </Button>
                        </td>
                        </tr>
                    ))}
                    </tbody>
                </Table>
                </div>

    
            <div className="d-md-none">
            {examHistory.map((exam, index) => (
                <div key={exam._id} className="border-bottom p-3">
                <div className="d-flex justify-content-between align-items-start mb-2">
                    <div>
                    <h6 className="mb-1">Exam #{examHistory.length - index}</h6>
                    <small className="text-muted">
                        {formatDate(exam.createdAt)}
                    </small>
                    </div>
                    <Badge bg={getScoreColor(exam.percentage)} className="fs-6">
                    {exam.percentage}%
                    </Badge>
                </div>
        
        <div className="row small mb-2">
            <div className="col-4">
            <strong>Questions:</strong><br />
            <span className="text-success">{exam.correctAnswers}</span>/{exam.totalQuestions}
            </div>
            <div className="col-4">
                <strong>Time:</strong><br />
                {formatTime(exam.duration)}
                </div>
                <div className="col-4">
                <strong>Status:</strong><br />
                {getStatusBadge(exam.status)}
                </div>
            </div>

            <div className="d-grid">
                <Button
                as={Link}
                to={`/exam/result/${exam._id}`}
                variant="outline-primary"
                        size="sm"
                        >
                        <i className="fas fa-eye me-2"></i>
                        View Details
                        </Button>
                    </div>
                    </div>
                ))}
                </div>
            </>
            )}
        </Card.Body>
        </Card>
    </Col>
    </Row>
    {examHistory.length > 0 && (
    <Row className="mt-4">
        <Col md={6}>
<Card>
    <Card.Header>
    <h6 className="mb-0">
        <i className="fas fa-chart-pie me-2"></i>
        Performance Analysis
    </h6>
    </Card.Header>
    <Card.Body>
    <div className="mb-3">
        <div className="d-flex justify-content-between align-items-center mb-1">
        <small>Consistency</small>
        <small>{stats.averageScore}% avg</small>
        </div>
        <div className="progress mb-2" style={{ height: '8px' }}>
        <div
            className={`progress-bar bg-${getScoreColor(stats.averageScore)}`}
                    style={{ width: `${stats.averageScore}%` }}
                ></div>
                </div>
            </div>

            <div className="row text-center">
                <div className="col-4">
                    <div className="stat-number text-success">
                      {Math.round((examHistory.filter(e => e.percentage >= 80).length / examHistory.length) * 100)}%
                    </div>
                    <div className="stat-label">Excellence Rate</div>
            </div>
            <div className="col-4">
            <div className="stat-number text-primary">
                {Math.round(stats.totalTimeSpent / stats.totalExams / 60)}m
            </div>
            <div className="stat-label">Avg Time</div>
            </div>
            <div className="col-4">
            <div className="stat-number text-info">
                {examHistory.length > 1 ? 
                (examHistory[0].percentage > examHistory[1].percentage ? '+' : '') +
                Math.round(examHistory[0].percentage - examHistory[1].percentage) + '%'
                : 'N/A'
                }
            </div>
            <div className="stat-label">Recent Change</div>
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>

          <Col md={6}>
            <Card>
              <Card.Header>
                <h6 className="mb-0">
                  <i className="fas fa-lightbulb me-2"></i>
                  Recommendations
                </h6>
              </Card.Header>
              <Card.Body>
                <div className="space-y-2">
                  {stats.averageScore < 60 && (
                    <div className="d-flex align-items-center mb-2">
                      <i className="fas fa-book text-primary me-2"></i>
                      <small>Focus on studying fundamentals before taking more exams</small>
                    </div>
                  )}
                  {stats.averageScore >= 60 && stats.averageScore < 80 && (
                    <div className="d-flex align-items-center mb-2">
                      <i className="fas fa-target text-success me-2"></i>
                      <small>Good progress! Aim for 80%+ to reach excellence level</small>
                </div>
                )}
                {stats.averageScore >= 80 && (
                <div className="d-flex align-items-center mb-2">
                    <i className="fas fa-star text-warning me-2"></i>
                    <small>Excellent performance! Consider advanced topics</small>
                </div>
                )}
                <div className="d-flex align-items-center mb-2">
                <i className="fas fa-clock text-info me-2"></i>
                <small>
                    {stats.totalTimeSpent / stats.totalExams < 1200 
                    ? "You're completing exams quickly - ensure you're not rushing"
                    : "Take your time to read questions carefully"}
                </small>
                </div>
                <div className="d-flex align-items-center">
                <i className="fas fa-calendar text-secondary me-2"></i>
                <small>Regular practice leads to consistent improvement</small>
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}
    </Container>
  );
};

export default ExamHistory;