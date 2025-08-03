import React, { useState } from 'react';
import ProgressIndicator from './ProgressIndicator';
import './InterestRegistrationView.css';

interface InterestStep2ViewProps {
  onNext: (settings: { preferredDay: 'wednesday' | 'friday'; notificationMethod: 'email' | 'push' | 'both' }) => void;
  onBack: () => void;
}

const InterestStep2View: React.FC<InterestStep2ViewProps> = ({
  onNext,
  onBack
}) => {
  const [preferredDay, setPreferredDay] = useState<'wednesday' | 'friday'>('wednesday');
  const [notificationMethod, setNotificationMethod] = useState<'email' | 'push' | 'both'>('both');

  const handleNext = () => {
    onNext({ preferredDay, notificationMethod });
  };

  return (
    <div className="interest-registration-view">
      <button className="back-btn" onClick={onBack}>← 뒤로</button>
      
      <ProgressIndicator 
        currentStep={2} 
        totalSteps={3} 
        stepTitles={['관심 확인', '알림 설정', '완료']}
      />
      
      <div className="registration-container">
        <div className="settings-header">
          <div className="settings-icon">⚙️</div>
          <h2 className="settings-title">알림 설정</h2>
          <p className="settings-subtitle">편하신 방식으로 설정해주세요</p>
        </div>

        {/* 알림 받을 요일 선택 */}
        <div className="setting-section">
          <h3 className="section-title">📅 언제 알림 받을까요?</h3>
          <div className="day-options">
            <button 
              className={`day-option ${preferredDay === 'wednesday' ? 'selected' : ''}`}
              onClick={() => setPreferredDay('wednesday')}
            >
              <div className="day-icon">📍</div>
              <div className="day-info">
                <strong>수요일 오후</strong>
                <span>모임 결과를 미리 확인</span>
              </div>
            </button>
            
            <button 
              className={`day-option ${preferredDay === 'friday' ? 'selected' : ''}`}
              onClick={() => setPreferredDay('friday')}
            >
              <div className="day-icon">⏰</div>
              <div className="day-info">
                <strong>금요일 오후</strong>
                <span>주말 모임 직전에 확인</span>
              </div>
            </button>
          </div>
        </div>

        {/* 알림 방법 선택 */}
        <div className="setting-section">
          <h3 className="section-title">🔔 어떻게 알림 받을까요?</h3>
          <div className="notification-options">
            <button 
              className={`notification-option ${notificationMethod === 'email' ? 'selected' : ''}`}
              onClick={() => setNotificationMethod('email')}
            >
              <span className="notification-icon">📧</span>
              <span>이메일만</span>
            </button>
            
            <button 
              className={`notification-option ${notificationMethod === 'push' ? 'selected' : ''}`}
              onClick={() => setNotificationMethod('push')}
            >
              <span className="notification-icon">📱</span>
              <span>앱 알림만</span>
            </button>
            
            <button 
              className={`notification-option ${notificationMethod === 'both' ? 'selected' : ''}`}
              onClick={() => setNotificationMethod('both')}
            >
              <span className="notification-icon">🔔</span>
              <span>둘 다</span>
            </button>
          </div>
        </div>

        {/* 다음 버튼 */}
        <div className="continue-section">
          <button className="continue-btn" onClick={handleNext}>
            설정 완료 →
          </button>
        </div>
      </div>
    </div>
  );
};

export default InterestStep2View;