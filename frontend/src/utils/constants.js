export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    ME: '/auth/me'
  },
  QUESTIONS: {
    RANDOM: '/questions/random',
    BY_ID: '/questions'
  },
  EXAM: {
    SUBMIT: '/exam/submit',
    RESULT: '/exam/result',
    HISTORY: '/exam/history'
  }
};

export const EXAM_CONFIG = {
  DURATION: parseInt(process.env.REACT_APP_EXAM_DURATION) || 1800, 
  QUESTIONS_COUNT: 10,
  AUTO_SAVE_INTERVAL: 30000, 
  WARNING_TIME: 300,
  CRITICAL_TIME: 60 
};

export const QUESTION_STATUS = {
  NOT_VISITED: 'not_visited',
  CURRENT: 'current',
  ANSWERED: 'answered',
  FLAGGED: 'flagged',
  NOT_ANSWERED: 'not_answered'
};

export const EXAM_STATUS = {
  NOT_STARTED: 'not_started',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  SUBMITTED: 'submitted',
  TIMEOUT: 'timeout'
};

export const LOCAL_STORAGE_KEYS = {
  AUTH_TOKEN: 'examApp_authToken',
  USER_DATA: 'examApp_userData',
  EXAM_STATE: 'examApp_examState',
  CURRENT_EXAM: 'examApp_currentExam'
};

export const VALIDATION_RULES = {
  PASSWORD: {
    MIN_LENGTH: 6,
    PATTERN: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
    MESSAGE: 'Password must contain at least one lowercase letter, one uppercase letter, and one number'
  },
  EMAIL: {
    PATTERN: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    MESSAGE: 'Please enter a valid email address'
  },
  NAME: {
    MIN_LENGTH: 2,
    MAX_LENGTH: 50,
    PATTERN: /^[a-zA-Z\s]+$/,
    MESSAGE: 'Name should contain only letters and spaces'
  }
};

export const MESSAGES = {
  SUCCESS: {
    REGISTRATION: 'Registration successful! You can now login.',
    LOGIN: 'Login successful! Welcome back.',
    EXAM_SUBMITTED: 'Exam submitted successfully!',
    LOGOUT: 'Logged out successfully.'
  },
  ERROR: {
    GENERIC: 'Something went wrong. Please try again.',
    NETWORK: 'Network error. Please check your connection.',
    UNAUTHORIZED: 'Session expired. Please login again.',
    EXAM_NOT_FOUND: 'Exam not found.',
    QUESTIONS_LOAD_FAILED: 'Failed to load questions. Please try again.',
    EXAM_SUBMIT_FAILED: 'Failed to submit exam. Please try again.'
  },
  WARNING: {
    EXAM_AUTO_SUBMIT: 'Time is up! Exam will be submitted automatically.',
    UNSAVED_CHANGES: 'You have unsaved changes. Are you sure you want to leave?',
    TIME_WARNING: 'Only 5 minutes remaining!',
    TIME_CRITICAL: 'Only 1 minute remaining!'
  },
  INFO: {
    EXAM_INSTRUCTIONS: 'Please read all instructions carefully before starting the exam.',
    AUTO_SAVE: 'Your progress is being saved automatically.',
    LOADING: 'Loading...'
  }
};

export const COLORS = {
  PRIMARY: '#667eea',
  SECONDARY: '#764ba2',
  SUCCESS: '#28a745',
  DANGER: '#dc3545',
  WARNING: '#ffc107',
  INFO: '#17a2b8',
  LIGHT: '#f8f9fa',
  DARK: '#343a40'
};