import React from 'react';
import './WeeklyMatchNotification.css';

interface MatchedUser {
  name: string;
  favoriteArtist: string;
  favoriteMovie: string;
  age: number;
}

interface WeeklyMatchNotificationProps {
  matchedUsers: MatchedUser[];
  meetingDate: string;
  meetingTime: string;
  location: string;
  userFavoriteArtist: string;
  userFavoriteMovie: string;
  onParticipate: () => void;
  onSkipThisWeek: () => void;
  onClose: () => void;
}

const WeeklyMatchNotification: React.FC<WeeklyMatchNotificationProps> = ({
  matchedUsers,
  meetingDate,
  meetingTime,
  location,
  userFavoriteArtist,
  userFavoriteMovie,
  onParticipate,
  onSkipThisWeek,
  onClose
}) => {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const month = date.getMonth() + 1;
    const day = date.getDate();
    const dayOfWeek = ['일', '월', '화', '수', '목', '금', '토'][date.getDay()];
    return `${month}월 ${day}일 (${dayOfWeek})`;
  };

  return (
    <div className="weekly-match-notification">
      <div className="notification-overlay" onClick={onClose}></div>
      
      <div className="notification-content">
        <button className="close-btn" onClick={onClose}>×</button>
        
        {/* 알림 헤더 */}
        <div className="notification-header">
          <div className="notification-icon">✨</div>
          <h2 className="notification-title">이번 주 매칭 결과 도착!</h2>
        </div>

        {/* 사용자 취향 요약 */}
        <div className="user-preferences-summary">
          <div className="preference-item">
            <span className="preference-icon">🎬</span>
            <span className="preference-name">{userFavoriteMovie}</span>
          </div>
          <div className="preference-item">
            <span className="preference-icon">🎵</span>
            <span className="preference-name">{userFavoriteArtist}</span>
          </div>
        </div>

        {/* 매칭 결과 */}
        <div className="match-result">
          <p className="match-description">
            <strong>관계 중심</strong>을 선택한 20~30대 <strong>{matchedUsers.length}명</strong>과 매칭되었어요
          </p>
        </div>

        {/* 매칭된 사용자들 미리보기 */}
        <div className="matched-users-preview">
          <h4 className="preview-title">이런 분들이 참여해요</h4>
          <div className="users-list">
            {matchedUsers.slice(0, 3).map((user, index) => (
              <div key={index} className="user-preview">
                <div className="user-info">
                  <span className="user-name">{user.name}님 ({user.age}세)</span>
                  <div className="user-preferences">
                    <span className="user-pref">🎵 {user.favoriteArtist}</span>
                    <span className="user-pref">🎬 {user.favoriteMovie}</span>
                  </div>
                </div>
              </div>
            ))}
            {matchedUsers.length > 3 && (
              <div className="more-users">
                +{matchedUsers.length - 3}명 더
              </div>
            )}
          </div>
        </div>

        {/* 모임 정보 */}
        <div className="meeting-info">
          <div className="info-item">
            <span className="info-icon">📅</span>
            <span className="info-text">{formatDate(meetingDate)} {meetingTime}</span>
          </div>
          <div className="info-item">
            <span className="info-icon">📍</span>
            <span className="info-text">{location}</span>
          </div>
        </div>

        {/* 행동 버튼들 */}
        <div className="notification-actions">
          <button className="skip-btn" onClick={onSkipThisWeek}>
            다음 주에 볼게요
          </button>
          <button className="participate-btn" onClick={onParticipate}>
            <span className="btn-icon">✨</span>
            이번 주 참석하기
          </button>
        </div>

        {/* 안내 메시지 */}
        <div className="reminder-message">
          <p className="reminder-text">
            💡 매주 수요일, 나와 똑같은 취향의 사람들을 금요일 저녁에 만나봐요!<br/>
            부담 없이 새로운 인연을 만들어보세요!
          </p>
        </div>
      </div>
    </div>
  );
};

export default WeeklyMatchNotification;