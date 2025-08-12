import React from 'react';

const Timer = ({ timeLeft, formattedTime, isWarning, isCritical, className = '' }) => {
  const getTimerClass = () => {
    let classes = 'card timer-container';
    if (isCritical) classes += ' timer-critical';
    else if (isWarning) classes += ' timer-warning';
    return classes;
  };

  const getTextClass = () => {
    if (isCritical) return 'text-white';
    if (isWarning) return 'text-warning';
    return 'text-primary';
  };

  return (
    <div className={`${getTimerClass()} ${className}`}>
      <div className="card-body text-center py-3">
        <div className="d-flex align-items-center justify-content-center">
          <i className="fas fa-clock me-2"></i>
          <span className={`h5 mb-0 fw-bold ${getTextClass()}`}>
            {formattedTime}
          </span>
        </div>
        {isWarning && !isCritical && (
          <small className="text-warning d-block mt-1">
            Time running out!
          </small>
        )}
        {isCritical && (
          <small className="text-white d-block mt-1">
            Final minute!
          </small>
        )}
      </div>
    </div>
  );
};

export default Timer;