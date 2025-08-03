import React, { useState } from 'react';
import './InterestRegistrationView.css';

interface InterestRegistrationViewProps {
  onRegisterInterest: (notificationSettings: NotificationSettings) => void;
  onBack: () => void;
  onSkip: () => void;
}

interface NotificationSettings {
  enableWeeklyMatch: boolean;
  preferredDay: 'wednesday' | 'friday';
  notificationMethod: 'email' | 'push' | 'both';
  autoParticipate: boolean;
}

const InterestRegistrationView: React.FC<InterestRegistrationViewProps> = ({
  onRegisterInterest,
  onBack,
  onSkip
}) => {
  const [settings, setSettings] = useState<NotificationSettings>({
    enableWeeklyMatch: true,
    preferredDay: 'wednesday',
    notificationMethod: 'both',
    autoParticipate: false
  });

  const handleRegister = () => {
    onRegisterInterest(settings);
  };

  return (
    <div className="interest-registration-view">
      <button className="back-btn" onClick={onBack}>← 뒤로</button>
      
      <div className="registration-container">
        {/* 메인 메시지 */}
        <div className="registration-header">
          <div className="comfort-icon">🌸</div>
          <h1 className="registration-title">지금 바로 참여하지 않아도 괜찮아요</h1>
          <p className="registration-subtitle">부담 없이 시작해보세요</p>
        </div>

        {/* 자동 모임 설명 */}
        <div className="auto-match-explanation">
          <div className="explanation-item">
            <div className="explanation-icon">🎯</div>
            <div className="explanation-content">
              <h3>매주 수요일 오후</h3>
              <p>당신과 잘 통하는 사람들로 모임이 자동으로 만들어져요</p>
            </div>
          </div>

          <div className="explanation-item">
            <div className="explanation-icon">✋</div>
            <div className="explanation-content">
              <h3>참석은 선택사항</h3>
              <p>참석하고 싶을 땐, 그 주 금요일에만 '참여하기'를 누르면 돼요</p>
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

        {/* 알림 설정 */}
        <div className="notification-settings">
          <h3 className="settings-title">알림 설정 (선택사항)</h3>
          
          <div className="setting-group">
            <label className="setting-label">
              <input
                type="checkbox"
                checked={settings.enableWeeklyMatch}
                onChange={(e) => setSettings({...settings, enableWeeklyMatch: e.target.checked})}
              />
              매주 모임 결과 받기
            </label>
          </div>

          <div className="setting-group">
            <label className="setting-label">알림 방법</label>
            <select
              value={settings.notificationMethod}
              onChange={(e) => setSettings({...settings, notificationMethod: e.target.value as any})}
              className="setting-select"
            >
              <option value="email">이메일만</option>
              <option value="push">앱 알림만</option>
              <option value="both">이메일 + 앱 알림</option>
            </select>
          </div>
        </div>

        {/* 주요 버튼들 */}
        <div className="registration-buttons">
          <button className="skip-btn" onClick={onSkip}>
            나중에 할게요
          </button>
          
          <button className="register-btn" onClick={handleRegister}>
            <span className="btn-icon">🔔</span>
            관심만 등록하고 종료하기
          </button>
        </div>

        {/* 안심 메시지 */}
        <div className="reassurance-message">
          <div className="reassurance-icon">💝</div>
          <p className="reassurance-text">
            언제든 설정을 변경하거나 알림을 중단할 수 있어요.<br/>
            부담 없이 새로운 인연의 기회를 만들어보세요!
          </p>
        </div>
      </div>
    </div>
  );
};

export default InterestRegistrationView;