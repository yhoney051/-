import React from 'react';
import './ProgressIndicator.css';

interface ProgressIndicatorProps {
  currentStep: number;
  totalSteps: number;
  stepTitles?: string[];
}

const ProgressIndicator: React.FC<ProgressIndicatorProps> = ({ 
  currentStep, 
  totalSteps, 
  stepTitles 
}) => {
  return (
    <div className="progress-indicator">
      <div className="progress-bar">
        <div 
          className="progress-fill"
          style={{ width: `${(currentStep / totalSteps) * 100}%` }}
        />
      </div>
      <div className="step-info">
        <span className="step-number">{currentStep}/{totalSteps}</span>
        {stepTitles && stepTitles[currentStep - 1] && (
          <span className="step-title">{stepTitles[currentStep - 1]}</span>
        )}
      </div>
    </div>
  );
};

export default ProgressIndicator;