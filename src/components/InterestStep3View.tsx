import React from 'react';
import ProgressIndicator from './ProgressIndicator';
import './InterestRegistrationView.css';

interface NotificationSettings {
  enableWeeklyMatch: boolean;
  preferredDay: 'wednesday' | 'friday';
  notificationMethod: 'email' | 'push' | 'both';
  autoParticipate: boolean;
}

interface InterestStep3ViewProps {
  settings: {
    preferredDay: 'wednesday' | 'friday';
    notificationMethod: 'email' | 'push' | 'both';
  };
  onComplete: (notificationSettings: NotificationSettings) => void;
  onBack: () => void;
}

const InterestStep3View: React.FC<InterestStep3ViewProps> = ({
  settings,
  onComplete,
  onBack
}) => {
  const handleComplete = () => {
    const notificationSettings: NotificationSettings = {
      enableWeeklyMatch: true,
      preferredDay: settings.preferredDay,
      notificationMethod: settings.notificationMethod,
      autoParticipate: false
    };
    onComplete(notificationSettings);
  };

  const getDayText = (day: 'wednesday' | 'friday') => {
    return day === 'wednesday' ? '수요일 오후' : '금요일 오후';
  };

  const getMethodText = (method: 'email' | 'push' | 'both') => {
    switch (method) {
      case 'email': return '이메일';
      case 'push': return '앱 알림';
      case 'both': return '이메일 + 앱 알림';
    }
  };

  return (
    <div className="interest-registration-view">
      <button className="back-btn" onClick={onBack}>← 뒤로</button>
      
      <ProgressIndicator 
        currentStep={3} 
        totalSteps={3} 
        stepTitles={['관심 확인', '알림 설정', '완료']}
      />
      
      <div className="registration-container">
        <div className="completion-header">
          <div className="completion-icon">🎉</div>
          <h2 className="completion-title">설정이 완료되었어요!</h2>
          <p className="completion-subtitle">이제 새로운 인연을 기다려주세요</p>
        </div>

        {/* 설정 요약 */}
        <div className="settings-summary">
          <h3 className="summary-title">📋 설정 요약</h3>
          <div className="summary-items">
            <div className="summary-item">
              <span className="summary-icon">📅</span>
              <div className="summary-content">
                <strong>알림 시간</strong>
                <span>{getDayText(settings.preferredDay)}</span>
              </div>
            </div>
            
            <div className="summary-item">
              <span className="summary-icon">🔔</span>
              <div className="summary-content">
                <strong>알림 방법</strong>
                <span>{getMethodText(settings.notificationMethod)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* 다음 단계 안내 */}
        <div className="next-steps-info">
          <div className="info-item">
            <span className="info-icon">⏳</span>
            <div className="info-text">
              <strong>첫 번째 모임은 다음 주부터</strong>
              <span>시작돼요</span>
            </div>
          </div>
          
          <div className="info-item">
            <span className="info-icon">🎯</span>
            <div className="info-text">
              <strong>모임 알림을 받으면</strong>
              <span>참여 여부를 선택하실 수 있어요</span>
            </div>
          </div>
        </div>

        {/* 완료 버튼 */}
        <div className="completion-section">
          <button className="complete-btn" onClick={handleComplete}>
            <span className="btn-icon">✨</span>
            오르빗 시작하기
          </button>
        </div>

        {/* 최종 안심 메시지 */}
        <div className="final-reassurance">
          <div className="reassurance-icon">💝</div>
          <p className="reassurance-text">
            언제든 설정을 변경하거나 알림을 중단할 수 있어요.<br/>
            새로운 인연의 기회를 즐겨보세요!
          </p>
        </div>
      </div>
    </div>
  );
};

export default InterestStep3View;