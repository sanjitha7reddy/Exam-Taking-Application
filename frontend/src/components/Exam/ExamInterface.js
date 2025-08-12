import React, { useState, useEffect, useCallback } from 'react';
import { Container, Row, Col, Card, Button, Alert, Modal } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { useTimer } from '../../hooks/useTimer';
import {examAPI} from '../../services/api';
import { EXAM_CONFIG, LOCAL_STORAGE_KEYS, MESSAGES } from '../../utils/constants';
import Timer from '../Common/Timer';
import Loading from '../Common/Loading';

const ExamInterface = () => {
  const navigate = useNavigate();
  const [examState, setExamState] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [autoSaving, setAutoSaving] = useState(false);

 
  useEffect(() => {
    const savedExam = localStorage.getItem(LOCAL_STORAGE_KEYS.CURRENT_EXAM);
    if (!savedExam) {
      navigate('/exam');
      return;
    }

    try {
      const parsedExam = JSON.parse(savedExam);
       const flaggedQ = parsedExam.flaggedQuestions;
  const visitedQ = parsedExam.visitedQuestions;

  parsedExam.flaggedQuestions =
    Array.isArray(flaggedQ) ? new Set(flaggedQ) : new Set([]);
  parsedExam.visitedQuestions =
    Array.isArray(visitedQ) ? new Set(visitedQ) : new Set([]);

  setExamState(parsedExam);
    } catch (error) {
      console.error('Error parsing exam state:', error);
      navigate('/exam');
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  const handleTimeUp = useCallback(() => {
    handleSubmitExam(true);
  }, []);

  const timer = useTimer(
    examState?.timeLeft || EXAM_CONFIG.DURATION,
    handleTimeUp,
    EXAM_CONFIG.WARNING_TIME,
    EXAM_CONFIG.CRITICAL_TIME
  );

  useEffect(() => {
    if (examState && !loading) {
      timer.start();
    }
  }, [examState, loading, timer]);

  useEffect(() => {
    if (!examState) return;

    const autoSaveInterval = setInterval(() => {
      setAutoSaving(true);
      try {
        const updatedExam = {
          ...examState,
          timeLeft: timer.timeLeft
        };
        saveExamState(updatedExam);
      } catch (error) {
        console.error('Auto-save error:', error);
      } finally {
        setAutoSaving(false);
      }
    }, EXAM_CONFIG.AUTO_SAVE_INTERVAL);

    return () => clearInterval(autoSaveInterval);
  }, [examState, timer.timeLeft]);

  useEffect(() => {
    const handleBeforeUnload = (e) => {
      if (examState && timer.isRunning) {
        e.preventDefault();
        e.returnValue = MESSAGES.WARNING.UNSAVED_CHANGES;
        return MESSAGES.WARNING.UNSAVED_CHANGES;
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [examState, timer.isRunning]);


  const saveExamState = (newState) => {
    const stateForStorage = {
      ...newState,
      flaggedQuestions: Array.from(newState.flaggedQuestions || []),
      visitedQuestions: Array.from(newState.visitedQuestions || [])
    };

    setExamState(newState);
    localStorage.setItem(LOCAL_STORAGE_KEYS.CURRENT_EXAM, JSON.stringify(stateForStorage));
  };

  const handleAnswerSelect = (questionIndex, optionIndex) => {
    if (!examState) return;

    const questionId = examState.questions[questionIndex]._id;
    const newAnswers = {
      ...examState.answers,
      [questionId]: optionIndex
    };

    const newVisitedQuestions = new Set(examState.visitedQuestions);
    newVisitedQuestions.add(questionIndex);

    saveExamState({
      ...examState,
      answers: newAnswers,
      visitedQuestions: newVisitedQuestions
    });
  };

  const handleQuestionNavigation = (questionIndex) => {
    if (!examState || questionIndex < 0 || questionIndex >= examState.questions.length) return;

    const newVisitedQuestions = new Set(examState.visitedQuestions);
    newVisitedQuestions.add(questionIndex);

    saveExamState({
      ...examState,
      currentQuestion: questionIndex,
      visitedQuestions: newVisitedQuestions
    });
  };

  const handleFlagQuestion = (questionIndex) => {
    if (!examState) return;

    const newFlaggedQuestions = new Set(examState.flaggedQuestions);
    if (newFlaggedQuestions.has(questionIndex)) {
      newFlaggedQuestions.delete(questionIndex);
    } else {
      newFlaggedQuestions.add(questionIndex);
    }

    saveExamState({
      ...examState,
      flaggedQuestions: newFlaggedQuestions
    });
  };

  const handleSubmitExam = async (isAutoSubmit = false) => {
    if (!examState) return;

    setSubmitting(true);
    timer.stop();

    try {
      const endTime = new Date().toISOString();
      const duration = Math.floor((new Date(endTime) - new Date(examState.startTime)) / 1000);

      const examData = {
        questions: examState.questions,
        answers: examState.answers,
        startTime: examState.startTime,
        endTime,
        duration,
        status: isAutoSubmit ? 'timeout' : 'submitted'
      };

      const response = await examAPI.submitExam(examData);

      // Clearing out the storaeg
      localStorage.removeItem(LOCAL_STORAGE_KEYS.CURRENT_EXAM);

      navigate(`/exam/result/${response.result.id}`, { state: { isAutoSubmit } });
    } catch (error) {
      console.error('Submit exam error:', error);
      setError(error.message || MESSAGES.ERROR.EXAM_SUBMIT_FAILED);
      timer.start();
    } finally {
      setSubmitting(false);
      setShowSubmitModal(false);
    }
  };

  const getQuestionStatus = (index) => {
    if (!examState) return '';

    const questionId = examState.questions[index]._id;
    const isAnswered = examState.answers.hasOwnProperty(questionId);
    const isFlagged = examState.flaggedQuestions.has(index);
    const isCurrent = examState.currentQuestion === index;

    if (isCurrent) return 'current';
    if (isFlagged) return 'flagged';
    if (isAnswered) return 'answered';
    return 'not_visited';
  };

  const getAnsweredCount = () => {
    if (!examState) return 0;
    return Object.keys(examState.answers).length;
  };

  if (loading) {
    return <Loading message="Loading exam..." />;
  }

  if (!examState) {
    return (
      <Container className="py-5">
        <Alert variant="danger">Exam session not found. Please start a new exam.</Alert>
      </Container>
    );
  }

  const currentQuestion = examState.questions[examState.currentQuestion];
  const currentQuestionId = currentQuestion._id;
  const selectedAnswer = examState.answers[currentQuestionId];

  return (
    <Container fluid className="py-3">
      <Row>
       
        <Col lg={3}>
          <div className="sticky-top" style={{ top: '20px' }}>
            <Timer
              timeLeft={timer.timeLeft}
              formattedTime={timer.formattedTime}
              isWarning={timer.isWarning}
              isCritical={timer.isCritical}
              className="mb-3"
            />

           
            <Card className="mb-3">
              <Card.Header>
        <h6 className="mb-0">
            <i className="fas fa-list me-2"></i>
            Questions ({getAnsweredCount()}/{examState.questions.length})
        </h6>
        </Card.Header>
        <Card.Body>
        <div className="question-grid">
            {examState.questions.map((_, index) => (
            <button
                key={index}
                className={`question-indicator ${getQuestionStatus(index)}`}
                onClick={() => handleQuestionNavigation(index)}
            >
                {index + 1}
            </button>
                  ))}
                </div>

            <div className="mt-3 small text-muted">
                <div>
                <span className="badge bg-secondary me-1"></span> Not Visited
                </div>
                <div>
                <span className="badge bg-success me-1"></span> Answered
                </div>
                <div>
                <span className="badge bg-primary me-1"></span> Current
                </div>
                <div>
                <span className="badge bg-warning me-1"></span> Flagged
                </div>
            </div>
              </Card.Body>
            </Card>

            {autoSaving && (
              <Alert variant="info" className="py-2 small">
                <i className="fas fa-sync fa-spin me-2"></i>
                Auto-saving...
              </Alert>
            )}
          </div>
        </Col>

        <Col lg={9}>
          {error && (
            <Alert variant="danger" className="mb-3">
              <i className="fas fa-exclamation-triangle me-2"></i> {error}
            </Alert>
          )}

          <Card className="question-card">
            <Card.Body>
              <div className="d-flex justify-content-between align-items-start mb-4">
                <div className="d-flex align-items-center">
                  <div className="question-number">{examState.currentQuestion + 1}</div>
                  <div>
                    <h5 className="mb-1">
                      Question {examState.currentQuestion + 1} of {examState.questions.length}
                    </h5>
                    <small className="text-muted">
                      Subject: {currentQuestion.subject} | Difficulty:{' '}
                      <span className="text-capitalize">{currentQuestion.difficulty}</span>
                    </small>
                  </div>
                </div>
                <Button
                  variant={
                    examState.flaggedQuestions.has(examState.currentQuestion)
                      ? 'warning'
                      : 'outline-warning'
                  }
                  size="sm"
                  onClick={() => handleFlagQuestion(examState.currentQuestion)}
                >
                  <i className="fas fa-flag"></i>
                  {examState.flaggedQuestions.has(examState.currentQuestion) ? ' Flagged' : ' Flag'}
                </Button>
              </div>

              <div className="mb-4">
                <h6 className="question-text">{currentQuestion.question}</h6>
              </div>

            <div className="mb-4">
            {currentQuestion.options.map((option, index) => (
                <button
                key={index}
                className={`option-btn ${selectedAnswer === index ? 'selected' : ''}`}
                onClick={() => handleAnswerSelect(examState.currentQuestion, index)}
                >
                <div className="d-flex align-items-center">
                    <span className="me-3 fw-bold">{String.fromCharCode(65 + index)}.</span>
                    <span>{option}</span>
                </div>
                </button>
                ))}
              </div>

              <div className="navigation-buttons">
                <div className="d-flex justify-content-between align-items-center">
                  <Button
                    variant="outline-secondary"
                    onClick={() =>
                      handleQuestionNavigation(examState.currentQuestion - 1)
                    }
                    disabled={examState.currentQuestion === 0}
                  >
                    <i className="fas fa-chevron-left me-2"></i> Previous
                  </Button>

                  <div className="text-center">
                    <small className="text-muted">
                      Progress:{' '}
                      {Math.round(
                        ((examState.currentQuestion + 1) / examState.questions.length) * 100
                      )}
                      %
                    </small>
                  </div>

                  {examState.currentQuestion === examState.questions.length - 1 ? (
                    <Button
                      variant="success"
                      size="lg"
                      onClick={() => setShowSubmitModal(true)}
                    >
                      <i className="fas fa-paper-plane me-2"></i> Submit Exam
                    </Button>
                  ) : (
                    <Button
                      variant="primary"
                      onClick={() =>
                        handleQuestionNavigation(examState.currentQuestion + 1)
                      }
                    >
                      Next <i className="fas fa-chevron-right ms-2"></i>
                    </Button>
                  )}
                </div>
              </div>
        </Card.Body>
        </Card>
    </Col>
    </Row>

    <Modal show={showSubmitModal} onHide={() => setShowSubmitModal(false)} centered>
    <Modal.Header closeButton>
        <Modal.Title>
        <i className="fas fa-paper-plane me-2"></i> Submit Exam
        </Modal.Title>
    </Modal.Header>
    <Modal.Body>
        <div className="mb-3">
        <h6>Are you sure you want to submit your exam?</h6>
        <p className="text-muted mb-3">
            Once submitted, you cannot make any changes to your answers.
        </p>

        <div className="bg-light p-3 rounded">
            <div className="row">
            <div className="col-6">
                <strong>Answered:</strong> {getAnsweredCount()}/{examState.questions.length}
                </div>
                <div className="col-6">
                  <strong>Time Remaining:</strong> {timer.formattedTime}
                </div>
              </div>
              {examState.questions.length - getAnsweredCount() > 0 && (
                <div className="mt-2">
                  <small className="text-warning">
                    <i className="fas fa-exclamation-triangle me-1"></i>
                    {examState.questions.length - getAnsweredCount()} question(s) not answered
                  </small>
                </div>
              )}
            </div>
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowSubmitModal(false)}>
            Continue Exam
          </Button>
          <Button
            variant="success"
            onClick={() => handleSubmitExam(false)}
            disabled={submitting}
          >
            {submitting ? (
              <>
                <i className="fas fa-spinner fa-spin me-2"></i> Submitting...
              </>
            ) : (
              <>
                <i className="fas fa-check me-2"></i> Yes, Submit
              </>
            )}
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default ExamInterface;
