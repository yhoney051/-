import React, { useState } from 'react';
import './UserInfoStepView.css';
import DevPageIndicator from './DevPageIndicator';

interface AgeInputViewProps {
  onNext: (age: number) => void;
  onBack: () => void;
}

const AgeInputView: React.FC<AgeInputViewProps> = ({
  onNext,
  onBack
}) => {
  const [age, setAge] = useState('');

  const handleNext = () => {
    const ageNum = parseInt(age);
    if (!age || ageNum < 18 || ageNum > 100) {
      alert('18세 이상 100세 이하의 나이를 입력해주세요.');
      return;
    }
    onNext(ageNum);
  };

  const handleAgeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    // 숫자만 입력 가능
    if (value === '' || /^\d+$/.test(value)) {
      setAge(value);
    }
  };

  return (
    <div className="user-info-step-view">
      <DevPageIndicator pageNumber="4" />
      <button className="back-btn" onClick={onBack}>← 뒤로</button>
      
      <div className="step-container">
        <div className="step-header">
          <h1 className="step-title">나이를 알려주세요</h1>
          <p className="step-subtitle">비슷한 연령대의 사람들과 매칭해드려요</p>
        </div>

        <div className="input-container">
          <div className="age-input-group">
            <input
              type="text"
              className="age-input"
              placeholder="나이"
              value={age}
              onChange={handleAgeChange}
              maxLength={3}
            />
            <span className="age-suffix">세</span>
          </div>
          <p className="input-hint">18세 이상만 가입 가능해요</p>
        </div>

        <div className="step-actions">
          <button 
            className="step-continue-btn" 
            onClick={handleNext}
            disabled={!age}
          >
            다음으로
          </button>
        </div>
      </div>
    </div>
  );
};

export default AgeInputView;