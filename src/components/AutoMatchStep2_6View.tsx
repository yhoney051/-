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

interface AutoMatchStep2_6ViewProps {
  favoriteArtist: string;
  favoriteMovie: string;
  lifeDirection?: LifeDirectionOption;
  onNext: () => void;
  onBack: () => void;
}

const AutoMatchStep2_6View: React.FC<AutoMatchStep2_6ViewProps> = ({
  favoriteArtist,
  favoriteMovie,
  lifeDirection,
  onNext,
  onBack
}) => {
  // 더미 사용자 데이터 (사용자와 같은 취향을 가진 사람들)
  const matchedUsers = [
    { nickname: '감성파', age: 27, movie: favoriteMovie, artist: favoriteArtist },
    { nickname: '우성', age: 26, movie: favoriteMovie, artist: favoriteArtist },
    { nickname: '민정', age: 29, movie: favoriteMovie, artist: favoriteArtist },
    { nickname: '시네마', age: 25, movie: favoriteMovie, artist: favoriteArtist }
  ];

  return (
    <div className="auto-match-result-view">
      <DevPageIndicator pageNumber="4-2.5" pageName="알림미리보기" />
      <button className="back-btn" onClick={onBack}>← 뒤로</button>
      
      <ProgressIndicator 
        currentStep={3} 
        totalSteps={4} 
        stepTitles={['발견 & 상세정보', '행복한 상상', '알림 미리보기', '다음 단계']}
      />
      
      <div className="match-result-container">
        <div className="notification-preview-header">
          <div className="preview-icon">📱</div>
          <h2 className="preview-title">이런 알림이 도착해요</h2>
          <p className="preview-subtitle">매주 수요일, 나와 똑같은 취향의 사람들을 금요일 저녁에 만나봐요!</p>
        </div>

        {/* 알림 미리보기 */}
        <div className="notification-mockup">
          <div className="notification-header">
            <div className="notification-app-info">
              <span className="app-icon">🌟</span>
              <span className="app-name">오르빗</span>
              <span className="notification-time">수요일 오후 2:00</span>
            </div>
          </div>
          
          <div className="notification-content">
            <h3 className="notification-title">✨ 이번 주 금요일 19:00</h3>
            <p className="notification-message">이런 사람들과 저녁 식사 어떠세요?</p>
            
            <div className="matched-users-table">
              <div className="table-header">
                <div className="col-nickname">닉네임</div>
                <div className="col-age">나이</div>
                <div className="col-movie">🎬 영화</div>
                <div className="col-artist">🎵 아티스트</div>
              </div>
              
              {matchedUsers.map((user, index) => (
                <div key={index} className="table-row">
                  <div className="col-nickname">{user.nickname}</div>
                  <div className="col-age">{user.age}</div>
                  <div className="col-movie">{user.movie}</div>
                  <div className="col-artist">{user.artist}</div>
                </div>
              ))}
            </div>
            
            <div className="notification-actions">
              <div className="action-btn participate">참여하기</div>
              <div className="action-btn skip">이번 주 건너뛰기</div>
            </div>
          </div>
        </div>

        {/* 알림 설명 */}
        <div className="notification-explanation">
          <div className="explanation-item">
            <span className="explanation-icon">📅</span>
            <div className="explanation-text">
              <strong>매주 수요일 오후 2시</strong>에 알림이 도착해요
            </div>
          </div>
          <div className="explanation-item">
            <span className="explanation-icon">🎯</span>
            <div className="explanation-text">
              <strong>나와 똑같은 취향</strong>의 사람들만 매칭돼요
            </div>
          </div>
          <div className="explanation-item">
            <span className="explanation-icon">🍽️</span>
            <div className="explanation-text">
              <strong>금요일 저녁 식사</strong>로 편안하게 만나요
            </div>
          </div>
        </div>

        {/* 다음 버튼 */}
        <div className="continue-section">
          <button className="continue-btn notification-btn" onClick={onNext}>
            알림 받기 시작하기 →
          </button>
        </div>
      </div>
    </div>
  );
};

export default AutoMatchStep2_6View;