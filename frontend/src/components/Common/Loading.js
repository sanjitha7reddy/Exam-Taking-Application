import React from 'react';

const Loading = ({ message = 'Loading...', size = 'md' }) => {
  const spinnerSize = size === 'sm' ? '1.5rem' : size === 'lg' ? '3rem' : '2rem';
  
  return (
    <div className="loading-container text-center py-5">
      <div 
        className="loading-spinner mx-auto mb-3"
        style={{ 
          width: spinnerSize, 
          height: spinnerSize,
          borderWidth: size === 'sm' ? '2px' : size === 'lg' ? '6px' : '4px'
        }}
      />
      <div className="text-muted">
        {message}
      </div>
    </div>
  );
};

export default Loading;