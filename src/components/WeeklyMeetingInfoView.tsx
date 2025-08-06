import React from 'react';
import './WeeklyMeetingInfoView.css';
import DevPageIndicator from './DevPageIndicator';

interface WeeklyMeetingInfoViewProps {
  onNext: () => void;
  onBack: () => void;
  favoriteMovie?: string;
  favoriteArtist?: string;
}

const WeeklyMeetingInfoView: React.FC<WeeklyMeetingInfoViewProps> = ({
  onNext,
  onBack,
  favoriteMovie = '라라랜드',
  favoriteArtist = 'IU'
}) => {
  // 더미 사용자 데이터 (사용자와 같은 취향을 가진 사람들)
  const matchedUsers = [
    { nickname: '감성파', gender: '여성', age: 27, movie: favoriteMovie, artist: favoriteArtist },
    { nickname: '우성', gender: '남성', age: 26, movie: favoriteMovie, artist: favoriteArtist },
    { nickname: '민정', gender: '여성', age: 29, movie: favoriteMovie, artist: favoriteArtist },
    { nickname: '시네마', gender: '남성', age: 25, movie: favoriteMovie, artist: favoriteArtist }
  ];

  return (
    <div className="weekly-meeting-info-view">
      <DevPageIndicator pageNumber="1" />
      <button className="back-btn" onClick={onBack}>← 뒤로</button>
      
      <div className="weekly-meeting-info-container">
        <h1 className="weekly-meeting-info-title">
          🤝 정기 모임
        </h1>
        
        <p className="weekly-meeting-info-subtitle">
          매주 내가 선택한 취향과 같은 4명이 모임을 가지고 있어요.
        </p>

        <h2 className="meeting-example-title">모임 예시</h2>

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
                <div className="col-gender">성별</div>
                <div className="col-age">나이</div>
                <div className="col-movie">🎬 영화</div>
                <div className="col-artist">🎵 아티스트</div>
              </div>
              
              {matchedUsers.map((user, index) => (
                <div key={index} className="table-row">
                  <div className="col-nickname">{user.nickname}</div>
                  <div className="col-gender">{user.gender}</div>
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

        <div className="weekly-meeting-info-actions">
          <button className="weekly-meeting-continue-btn" onClick={onNext}>
            계속하기
          </button>
        </div>
      </div>
    </div>
  );
};

export default WeeklyMeetingInfoView;