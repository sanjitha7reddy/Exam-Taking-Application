import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Alert, Badge } from 'react-bootstrap';
import { Link, useParams, useLocation } from 'react-router-dom';
import {examAPI}  from '../../services/api';
import Loading from '../Common/Loading';

const Results = () => {
  const { resultId } = useParams();
  const location = useLocation();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showDetailedResults, setShowDetailedResults] = useState(false);

  const isAutoSubmit = location.state?.isAutoSubmit || false;

  useEffect(() => {
    fetchResult();
  }, [resultId]);

  const fetchResult = async () => {
    try {
      setLoading(true);
      const response = await examAPI.getResult(resultId);
      setResult(response.result);
    } catch (error) {
      console.error('Error fetching result:', error);
      setError('Failed to load exam result. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}m ${remainingSeconds}s`;
  };

  const getGradeInfo = (percentage) => {
    if (percentage >= 90) return { grade: 'A+', color: 'success', message: 'Excellent!' };
    if (percentage >= 80) return { grade: 'A', color: 'success', message: 'Very Good!' };
    if (percentage >= 70) return { grade: 'B', color: 'primary', message: 'Good!' };
    if (percentage >= 60) return { grade: 'C', color: 'warning', message: 'Average' };
    if (percentage >= 50) return { grade: 'D', color: 'warning', message: 'Below Average' };
    return { grade: 'F', color: 'danger', message: 'Needs Improvement' };
  };

  const getOptionLabel = (index) => {
    return String.fromCharCode(65 + index);
  };

  if (loading) {
    return <Loading message="Loading your results..." />;
  }

  if (error) {
    return (
      <Container className="py-5">
        <Alert variant="danger" className="text-center">
          <i className="fas fa-exclamation-triangle me-2"></i>
          {error}
        </Alert>
      </Container>
    );
  }

  if (!result) {
    return (
      <Container className="py-5">
        <Alert variant="warning" className="text-center">
          <i className="fas fa-search me-2"></i>
          Result not found.
        </Alert>
      </Container>
    );
  }

  const gradeInfo = getGradeInfo(result.percentage);

  return (
    <Container className="py-5">
     
      {isAutoSubmit && (
        <Alert variant="info" className="mb-4">
          <i className="fas fa-clock me-2"></i>
          <strong>Time's Up!</strong> Your exam was automatically submitted when the time limit was reached.
        </Alert>
      )}

     
      <Row className="justify-content-center mb-4">
        <Col md={8}>
          <Card className="result-card shadow-custom">
            <Card.Body>
              <div className="text-center mb-4">
                <i className={`fas fa-trophy fa-3x text-${gradeInfo.color} mb-3`}></i>
                <h2 className="text-gradient mb-2">Exam Completed!</h2>
                <h3 className={`text-${gradeInfo.color} mb-2`}>{gradeInfo.message}</h3>
              </div>

              <Row className="text-center">
                <Col md={4} className="mb-3">
                  <div className="result-score">{result.percentage}%</div>
                  <h5 className="text-muted">Score</h5>
                </Col>
                <Col md={4} className="mb-3">
                  <div className={`result-score text-${gradeInfo.color}`}>{gradeInfo.grade}</div>
                  <h5 className="text-muted">Grade</h5>
                </Col>
                <Col md={4} className="mb-3">
                  <div className="result-score text-info">{result.correctAnswers}/{result.totalQuestions}</div>
                  <h5 className="text-muted">Correct</h5>
                </Col>
              </Row>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      
      <Row>
        <Col md={6} className="mb-4">
          <Card>
            <Card.Header>
              <h5 className="mb-0">
                <i className="fas fa-chart-bar me-2"></i>
                Performance Summary
              </h5>
            </Card.Header>
            <Card.Body>
              <div className="result-details">
                <div className="stat-item">
                  <div className="stat-number text-success">{result.correctAnswers}</div>
                  <div className="stat-label">Correct Answers</div>
                </div>
                <div className="stat-item">
                  <div className="stat-number text-danger">{result.incorrectAnswers}</div>
                  <div className="stat-label">Incorrect Answers</div>
                </div>
                <div className="stat-item">
                  <div className="stat-number text-warning">{result.unansweredQuestions}</div>
                  <div className="stat-label">Unanswered</div>
                </div>
                <div className="stat-item">
                  <div className="stat-number text-info">{formatTime(result.duration)}</div>
                  <div className="stat-label">Time Taken</div>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col md={6} className="mb-4">
          <Card>
            <Card.Header>
              <h5 className="mb-0">
                <i className="fas fa-info-circle me-2"></i>
                Exam Details
              </h5>
            </Card.Header>
            <Card.Body>
              <div className="row">
                <div className="col-sm-6 mb-3">
                  <strong>Exam Date:</strong><br />
                  <span className="text-muted">
                    {new Date(result.createdAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </span>
                </div>
                <div className="col-sm-6 mb-3">
                  <strong>Status:</strong><br />
                  <Badge bg={result.status === 'timeout' ? 'warning' : 'success'} className="text-capitalize">
                    {result.status === 'timeout' ? 'Auto-submitted' : result.status}
                  </Badge>
                </div>
                <div className="col-sm-6 mb-3">
                  <strong>Total Questions:</strong><br />
                  <span className="text-muted">{result.totalQuestions}</span>
                </div>
                <div className="col-sm-6 mb-3">
                  <strong>Points Scored:</strong><br />
                  <span className="text-muted">{result.score}</span>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

     
      {result.questions && result.questions.length > 0 && (
        <Row>
          <Col>
            <Card>
              <Card.Header className="d-flex justify-content-between align-items-center">
                <h5 className="mb-0">
                  <i className="fas fa-list-alt me-2"></i>
                  Question Review
                </h5>
                <Button
                  variant="outline-primary"
                  size="sm"
                  onClick={() => setShowDetailedResults(!showDetailedResults)}
                >
                  {showDetailedResults ? 'Hide Details' : 'Show Details'}
                  <i className={`fas fa-chevron-${showDetailedResults ? 'up' : 'down'} ms-2`}></i>
                </Button>
              </Card.Header>
              {showDetailedResults && (
                <Card.Body>
                  {result.questions.map((questionResult, index) => {
                    const question = questionResult.questionId;
                    if (!question) return null;

                    return (
                      <div key={question._id} className="border-bottom pb-4 mb-4">
                        <div className="d-flex justify-content-between align-items-start mb-3">
                          <div>
                            <h6 className="mb-1">
                              Question {index + 1}
                              <Badge 
                                bg={questionResult.isCorrect ? 'success' : 'danger'} 
                                className="ms-2"
                              >
                                {questionResult.isCorrect ? 'Correct' : 'Incorrect'}
                              </Badge>
                            </h6>
                            <small className="text-muted">Subject: {question.subject}</small>
                          </div>
                        </div>

                        <p className="mb-3">{question.question}</p>

                        <div className="row">
                          {question.options.map((option, optionIndex) => {
                            const isSelected = questionResult.selectedAnswer === optionIndex;
                            const isCorrect = question.correctAnswer === optionIndex;
                            
                            let optionClass = 'option-btn';
                            if (isCorrect) {
                              optionClass += ' correct';
                            } else if (isSelected && !isCorrect) {
                              optionClass += ' incorrect';
                            }

                            return (
                              <div key={optionIndex} className="col-12 mb-2">
                                <div className={optionClass}>
                                  <div className="d-flex align-items-center justify-content-between">
                                    <div className="d-flex align-items-center">
                                      <span className="me-3 fw-bold">
                                        {getOptionLabel(optionIndex)}.
                                      </span>
                                      <span>{option}</span>
                                    </div>
                                    <div>
                                      {isSelected && (
                                        <i className="fas fa-user-check me-2" title="Your answer"></i>
                                      )}
                                      {isCorrect && (
                                <i className="fas fa-check-circle text-success" title="Correct answer"></i>
                                )}
                            </div>
                            </div>
                        </div>
                        </div>
                    );
                    })}
                </div>

                {question.explanation && (
                    <div className="mt-3">
                    <Alert variant="info" className="mb-0">
                        <strong>Explanation:</strong> {question.explanation}
                    </Alert>
                    </div>
                )}
                </div>
            );
            })}
        </Card.Body>
        )}
            </Card>
          </Col>
        </Row>
      )}

     
      <Row className="mt-4">
        <Col className="text-center">
          <div className="d-flex gap-3 justify-content-center">
            <Button as={Link} to="/exam" variant="primary" size="lg">
              <i className="fas fa-redo me-2"></i>
              Take Another Exam
            </Button>
            <Button as={Link} to="/history" variant="outline-primary" size="lg">
              <i className="fas fa-history me-2"></i>
              View History
            </Button>
            <Button as={Link} to="/dashboard" variant="outline-secondary" size="lg">
              <i className="fas fa-home me-2"></i>
              Dashboard
            </Button>
          </div>
        </Col>
      </Row>

      <Row className="mt-4">
        <Col md={8} className="mx-auto">
          <Card className="bg-light">
            <Card.Body>
              <h6 className="text-center mb-3">
                <i className="fas fa-lightbulb me-2"></i>
                Performance Tips
              </h6>
              <div className="row text-center">
                {result.percentage >= 80 ? (
                  <>
                    <div className="col-md-4">
                      <i className="fas fa-star text-warning mb-2"></i>
                      <p className="small mb-0">Excellent work! Keep it up!</p>
                    </div>
                    <div className="col-md-4">
                      <i className="fas fa-trophy text-success mb-2"></i>
                      <p className="small mb-0">You're ready for advanced topics</p>
                    </div>
                    <div className="col-md-4">
                      <i className="fas fa-share text-primary mb-2"></i>
                      <p className="small mb-0">Share your success with friends</p>
                    </div>
                  </>
                ) : result.percentage >= 60 ? (
                  <>
                    <div className="col-md-4">
                      <i className="fas fa-book text-info mb-2"></i>
                      <p className="small mb-0">Review the topics you missed</p>
                    </div>
                <div className="col-md-4">
                    <i className="fas fa-clock text-warning mb-2"></i>
                    <p className="small mb-0">Practice time management</p>
                </div>
                <div className="col-md-4">
                    <i className="fas fa-redo text-success mb-2"></i>
                    <p className="small mb-0">Take more practice exams</p>
                </div>
                </>
            ) : (
                <>
                <div className="col-md-4">
                    <i className="fas fa-study text-primary mb-2"></i>
                    <p className="small mb-0">Focus on fundamental concepts</p>
                </div>
                <div className="col-md-4">
                    <i className="fas fa-users text-info mb-2"></i>
                    <p className="small mb-0">Consider study groups</p>
                </div>
                <div className="col-md-4">
                    <i className="fas fa-heart text-danger mb-2"></i>
                    <p className="small mb-0">Don't give up! Practice makes perfect</p>
                </div>
                  </>
                )}
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default Results;