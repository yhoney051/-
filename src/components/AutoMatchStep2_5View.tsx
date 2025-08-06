import React from 'react';
import ProgressIndicator from './ProgressIndicator';
import './AutoMatchResultView.css';
import DevPageIndicator from './DevPageIndicator';

interface LifeDirectionOption {
  id: number;
  title: string;
  description: string;
  category: string;
  icon: string;
}

interface AutoMatchStep2_5ViewProps {
  favoriteArtist: string;
  favoriteMovie: string;
  lifeDirection?: LifeDirectionOption;
  onNext: () => void;
  onBack: () => void;
}

const AutoMatchStep2_5View: React.FC<AutoMatchStep2_5ViewProps> = ({
  favoriteArtist,
  favoriteMovie,
  lifeDirection,
  onNext,
  onBack
}) => {
  return (
    <div className="auto-match-result-view">
      <DevPageIndicator pageNumber="4-2.5" pageName="알림미리보기" />
      <button className="back-btn" onClick={onBack}>← 뒤로</button>
      
      <ProgressIndicator 
        currentStep={3} 
        totalSteps={4} 
        stepTitles={['발견 & 상세정보', '정기 모임', '알림 미리보기', '다음 단계']}
      />
      
      <div className="match-result-container">
        <div className="notification-preview-header">
          <div className="notification-icon">📱</div>
          <h2 className="notification-title">알림미리보기</h2>
          <p className="notification-subtitle">매주 금요일 내 근처에서 모임이 열려요</p>
        </div>

        {/* 알림 미리보기 콘텐츠 */}
        <div className="notification-preview-content">
          <div className="notification-card">
            <div className="notification-header">
              <span className="notification-badge">🔔 새 모임 알림</span>
              <span className="notification-time">매주 금요일</span>
            </div>
            
            <div className="notification-body">
              <h3 className="notification-meeting-title">
                {favoriteMovie}을 좋아하거나 {favoriteArtist}를 좋아하는 사람들의 모임
              </h3>
              
              <div className="notification-details">
                <div className="detail-item">
                  <span className="detail-icon">📍</span>
                  <span className="detail-text">내 근처에서</span>
                </div>
                <div className="detail-item">
                  <span className="detail-icon">👥</span>
                  <span className="detail-text">4명의 멤버</span>
                </div>
                <div className="detail-item">
                  <span className="detail-icon">⏰</span>
                  <span className="detail-text">매주 금요일 저녁</span>
                </div>
              </div>
              
              <p className="notification-description">
                언제든 원하는 주 금요일에 자유롭게 참석할 수 있어요!
              </p>
            </div>
            
            <div className="notification-actions">
              <button className="notification-join-btn">💭 관심있어요</button>
              <button className="notification-pass-btn">다음에 할게요</button>
            </div>
          </div>
        </div>

        {/* 다음 버튼 */}
        <div className="continue-section">
          <button className="continue-btn notification-btn" onClick={onNext}>
            <span className="btn-icon">✨</span>
            이런 알림이 와요!
          </button>
        </div>
      </div>
    </div>
  );
};

export default AutoMatchStep2_5View;