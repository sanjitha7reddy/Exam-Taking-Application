import React, { useState } from 'react';
import { Container, Row, Col, Card, Button, Alert, Form } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { questionsAPI } from '../../services/api';
import { EXAM_CONFIG, LOCAL_STORAGE_KEYS } from '../../utils/constants';
import Loading from '../Common/Loading';

const StartExam = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [agreed, setAgreed] = useState(false);
  const navigate = useNavigate();

  const handleStartExam = async () => {
    if (!agreed) {
      setError('Please agree to the terms and conditions before starting the exam.');
      return;
    }

    setLoading(true);
    setError('');

    try {
     
      const response = await questionsAPI.getRandomQuestions(EXAM_CONFIG.QUESTIONS_COUNT);
      
      if (!response.questions || response.questions.length === 0) {
        throw new Error('No questions available for the exam');
      }

 
      const examState = {
        questions: response.questions,
        answers: {},
        currentQuestion: 0,
        startTime: new Date().toISOString(),
        timeLeft: EXAM_CONFIG.DURATION,
        flaggedQuestions: new Set(),
        visitedQuestions: new Set([0]),
        status: 'in_progress'
      };

      localStorage.setItem(LOCAL_STORAGE_KEYS.CURRENT_EXAM, JSON.stringify(examState));

      navigate('/exam/interface');
    } catch (error) {
      console.error('Error starting exam:', error);
      setError(error.message || 'Failed to start exam. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    return `${minutes} minute${minutes !== 1 ? 's' : ''}`;
  };

  if (loading) {
    return <Loading message="Preparing your exam..." />;
  }

return (
<Container className="py-5">
    <Row className="justify-content-center">
    <Col md={8} lg={6}>
        <Card className="shadow-custom">
        <Card.Header className="text-center">
            <h3 className="mb-0 text-white">
            <i className="fas fa-file-alt me-2"></i>
            Start New Exam
            </h3>
            <p className="mt-2 mb-0 text-light">
            Prepare yourself for the examination
            </p>
        </Card.Header>
        <Card.Body className="p-4">
            {error && (
            <Alert variant="danger" className="d-flex align-items-center">
                <i className="fas fa-exclamation-triangle me-2"></i>
                {error}
            </Alert>
            )}

            <div className="mb-4">
            <h5 className="text-primary mb-3">
                <i className="fas fa-info-circle me-2"></i>
                Exam Information
            </h5>
            
            <div className="row">
                <div className="col-sm-6 mb-3">
                <div className="d-flex align-items-center">
                    <i className="fas fa-question-circle text-primary me-2"></i>
                    <div>
                    <strong>Questions:</strong><br />
                    <span className="text-muted">{EXAM_CONFIG.QUESTIONS_COUNT} Multiple Choice</span>
                    </div>
                </div>
                </div>
                <div className="col-sm-6 mb-3">
                <div className="d-flex align-items-center">
                    <i className="fas fa-clock text-primary me-2"></i>
                <div>
                <strong>Duration:</strong><br />
                <span className="text-muted">{formatTime(EXAM_CONFIG.DURATION)}</span>
                </div>
            </div>
            </div>
        </div>
        </div>

        <div className="mb-4">
        <h5 className="text-primary mb-3">
            <i className="fas fa-list-ol me-2"></i>
            Instructions
        </h5>
        
        <div className="bg-light p-3 rounded">
            <ul className="mb-0">
            <li className="mb-2">
                <strong>Time Management:</strong> You have {formatTime(EXAM_CONFIG.DURATION)} to complete all {EXAM_CONFIG.QUESTIONS_COUNT} questions.
            </li>
            <li className="mb-2">
                <strong>Navigation:</strong> Use the "Next" and "Previous" buttons to navigate between questions.
            </li>
            <li className="mb-2">
                <strong>Answer Selection:</strong> Click on your chosen option to select it. You can change your answer anytime.
            </li>
            <li className="mb-2">
                <strong>Question Status:</strong> Questions are color-coded:
                <ul className="mt-2">
                <li><span className="badge bg-secondary me-2">Gray</span> Not visited</li>
                <li><span className="badge bg-primary me-2">Blue</span> Current question</li>
                <li><span className="badge bg-success me-2">Green</span> Answered</li>
                <li><span className="badge bg-warning text-dark me-2">Yellow</span> Flagged for review</li>
                </ul>
            </li>
            <li className="mb-2">
                <strong>Auto-Save:</strong> Your progress is automatically saved every {EXAM_CONFIG.AUTO_SAVE_INTERVAL / 1000} seconds.
            </li>
            <li className="mb-2">
                <strong>Time Warnings:</strong> You'll receive warnings at 5 minutes and 1 minute remaining.
            </li>
            <li className="mb-0">
                <strong>Auto-Submit:</strong> The exam will automatically submit when time runs out.
            </li>
            </ul>
        </div>
        </div>

        <div className="mb-4">
        <h6 className="text-primary mb-2">
            <i className="fas fa-desktop me-2"></i>
            Technical Requirements
        </h6>
        <div className="small text-muted">
            <ul className="mb-0">
            <li>Stable internet connection required</li>
            <li>Do not refresh or close the browser during the exam</li>
            <li>Ensure your device has sufficient battery</li>
            </ul>
        </div>
        </div>
        <div className="mb-4">
        <Form.Check
            type="checkbox"
            id="agreement"
            checked={agreed}
            onChange={(e) => setAgreed(e.target.checked)}
            label={
            <span>
                I have read and understood all the instructions. I agree to follow the exam rules and acknowledge that any violation may result in disqualification.
            </span>
            }
        />
        </div>
        <div className="d-flex gap-2">
        <Button
            variant="secondary"
            onClick={() => navigate('/dashboard')}
            className="flex-fill"
        >
            <i className="fas fa-arrow-left me-2"></i>
            Back to Dashboard
        </Button>
        <Button
            variant="success"
            onClick={handleStartExam}
            disabled={!agreed}
            className="flex-fill"
            size="lg"
                >
                  <i className="fas fa-play me-2"></i>
                  Start Exam
                </Button>
              </div>
              <div className="mt-3">
                <Alert variant="warning" className="mb-0 small">
                  <i className="fas fa-exclamation-triangle me-2"></i>
                  <strong>Important:</strong> Once you start the exam, the timer will begin immediately. Make sure you're ready before clicking "Start Exam".
                </Alert>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default StartExam;