import React from 'react';
import ProgressIndicator from './ProgressIndicator';
import './InterestRegistrationView.css';
import DevPageIndicator from './DevPageIndicator';

interface InterestStep1ViewProps {
  onInterested: () => void;
  onSkip: () => void;
  onBack: () => void;
}

const InterestStep1View: React.FC<InterestStep1ViewProps> = ({
  onInterested,
  onSkip,
  onBack
}) => {
  return (
    <div className="interest-registration-view">
      <DevPageIndicator pageNumber="5-1" pageName="관심등록1단계" />
      <button className="back-btn" onClick={onBack}>← 뒤로</button>
      
      <ProgressIndicator 
        currentStep={1} 
        totalSteps={3} 
        stepTitles={['관심 확인', '알림 설정', '완료']}
      />
      
      <div className="registration-container">
        {/* 메인 메시지 */}
        <div className="registration-header">
          <div className="comfort-icon">🌸</div>
          <h1 className="registration-title">정기 모임에 관심이 있으신가요?</h1>
          <p className="registration-subtitle">부담 없이 시작해보세요</p>
        </div>

        {/* 자동 모임 설명 */}
        <div className="auto-match-explanation">
          <div className="explanation-item">
            <div className="explanation-icon">🎯</div>
            <div className="explanation-content">
              <h3>매주 자동 모임</h3>
              <p>당신과 잘 통하는 사람들로 모임이 자동으로 만들어져요</p>
            </div>
          </div>

          <div className="explanation-item">
            <div className="explanation-icon">✋</div>
            <div className="explanation-content">
              <h3>참석은 선택사항</h3>
              <p>참석하고 싶을 때만 '참여하기'를 누르면 돼요</p>
            </div>
          </div>

          <div className="explanation-item">
            <div className="explanation-icon">🔔</div>
            <div className="explanation-content">
              <h3>부드러운 알림</h3>
              <p>강제가 아닌 선택의 기회만 제공해드려요</p>
            </div>
          </div>
        </div>

        {/* 선택 버튼들 */}
        <div className="choice-buttons">
          <button className="interested-btn" onClick={onInterested}>
            <span className="btn-icon">✨</span>
            네, 관심 있어요!
          </button>
          
          <button className="skip-btn-large" onClick={onSkip}>
            지금은 괜찮아요
          </button>
        </div>

        {/* 안심 메시지 */}
        <div className="reassurance-message-simple">
          <p className="reassurance-text-simple">
            언제든 마음을 바꿀 수 있어요 💝
          </p>
        </div>
      </div>
    </div>
  );
};

export default InterestStep1View;