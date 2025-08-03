import React from 'react';
import ProgressIndicator from './ProgressIndicator';
import './AutoMatchResultView.css';
import DevPageIndicator from './DevPageIndicator';

interface AutoMatchStep3ViewProps {
  suggestedLocation: string;
  onContinue: () => void;
  onBack: () => void;
}

const AutoMatchStep3View: React.FC<AutoMatchStep3ViewProps> = ({
  suggestedLocation,
  onContinue,
  onBack
}) => {
  return (
    <div className="auto-match-result-view">
      <DevPageIndicator pageNumber="4-3" pageName="다음단계" />
      <button className="back-btn" onClick={onBack}>← 뒤로</button>
      
      <ProgressIndicator 
        currentStep={4} 
        totalSteps={4} 
        stepTitles={['발견 & 상세정보', '행복한 상상', '알림 미리보기', '다음 단계']}
      />
      
      <div className="match-result-container">
        <div className="next-steps-header">
          <div className="location-icon-large">🎯</div>
          <h2 className="next-steps-title">이제 어떻게 할까요?</h2>
        </div>

        {/* 위치 정보 및 안내 */}
        <div className="location-suggestion">
          <div className="location-card">
            <div className="location-icon">📍</div>
            <div className="location-content">
              <h3 className="location-title">추천 만남 장소</h3>
              <p className="location-name">{suggestedLocation}</p>
              <p className="location-description">
                이 지역에서 비슷한 취향의 사람들과 자주 만날 수 있어요
              </p>
            </div>
          </div>
        </div>

        {/* 다음 단계 안내 */}
        <div className="next-action-guide">
          <div className="guide-item">
            <span className="guide-icon">🔔</span>
            <div className="guide-text">
              <strong>정기 모임 알림</strong>을 설정하고
            </div>
          </div>
          <div className="guide-item">
            <span className="guide-icon">👥</span>
            <div className="guide-text">
              <strong>실제 만남</strong>에 참여해보세요!
            </div>
          </div>
        </div>

        {/* 계속하기 버튼 */}
        <div className="continue-section">
          <button className="continue-btn primary" onClick={onContinue}>
            알림 설정하러 가기 →
          </button>
        </div>
      </div>
    </div>
  );
};

export default AutoMatchStep3View;