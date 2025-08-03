import React from 'react';
import './WeeklyMeetingInfoView.css';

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
  return (
    <div className="weekly-meeting-info-view">
      <div className="weekly-meeting-info-container">
        <h1 className="weekly-meeting-info-title">
          🤝 정기 모임
        </h1>
        
        <p className="weekly-meeting-info-subtitle">
          매주 내가 선택한 취향과 같은 4명이 모임을 가지고 있어요.
        </p>

        <div className="weekly-meeting-info-actions">
          <button className="weekly-meeting-continue-btn" onClick={onNext}>
            계속하기
          </button>
          
          <button className="weekly-meeting-back-btn" onClick={onBack}>
            이전으로
          </button>
        </div>
      </div>
    </div>
  );
};

export default WeeklyMeetingInfoView;