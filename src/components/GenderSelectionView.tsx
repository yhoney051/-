import React, { useState } from 'react';
import './UserInfoStepView.css';
import DevPageIndicator from './DevPageIndicator';

interface GenderSelectionViewProps {
  onNext: (gender: string) => void;
  onBack: () => void;
}

const GenderSelectionView: React.FC<GenderSelectionViewProps> = ({
  onNext,
  onBack
}) => {
  const [selectedGender, setSelectedGender] = useState('');

  const genders = [
    { value: 'male', label: '남성', emoji: '👨' },
    { value: 'female', label: '여성', emoji: '👩' },
    { value: 'other', label: '기타', emoji: '👤' }
  ];

  const handleNext = () => {
    if (!selectedGender) {
      alert('성별을 선택해주세요.');
      return;
    }
    onNext(selectedGender);
  };

  return (
    <div className="user-info-step-view">
      <DevPageIndicator pageNumber="3" />
      <button className="back-btn" onClick={onBack}>← 뒤로</button>
      
      <div className="step-container">
        <div className="step-header">
          <h1 className="step-title">성별을 알려주세요</h1>
          <p className="step-subtitle">더 정확한 매칭을 위해 필요해요</p>
        </div>

        <div className="options-container">
          {genders.map((gender) => (
            <button
              key={gender.value}
              className={`option-button ${selectedGender === gender.value ? 'selected' : ''}`}
              onClick={() => setSelectedGender(gender.value)}
            >
              <span className="option-emoji">{gender.emoji}</span>
              <span className="option-label">{gender.label}</span>
            </button>
          ))}
        </div>

        <div className="step-actions">
          <button 
            className="step-continue-btn" 
            onClick={handleNext}
            disabled={!selectedGender}
          >
            다음으로
          </button>
        </div>
      </div>
    </div>
  );
};

export default GenderSelectionView;