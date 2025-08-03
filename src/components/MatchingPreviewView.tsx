import React from 'react';
import './MatchingPreviewView.css';
import RoomMatchPreview from './RoomMatchPreview';

interface LifeDirectionOption {
  id: number;
  title: string;
  description: string;
  category: string;
  icon: string;
}

interface MatchingPreviewViewProps {
  favoriteArtist: string;
  favoriteMovie: string;
  lifeDirection?: LifeDirectionOption;
  onComplete: () => void;
  onJoinRoom: (roomId: string) => void;
  onBack: () => void;
}

const MatchingPreviewView: React.FC<MatchingPreviewViewProps> = ({ 
  favoriteArtist,
  favoriteMovie,
  lifeDirection,
  onComplete, 
  onJoinRoom, 
  onBack 
}) => {
  const handleJoinRoom = (roomId: string) => {
    onJoinRoom(roomId);
  };

  return (
    <div className="matching-preview-view">
      <button className="back-btn" onClick={onBack}>← 뒤로</button>
      
      <div className="matching-container">
        <div className="matching-header">
          <div className="step-indicator">
            <span className="step-number">4</span>
            <span className="step-total">/ 4</span>
          </div>
          <h1 className="matching-title">매칭 결과를 확인해보세요</h1>
          <p className="matching-subtitle">당신과 비슷한 취향을 가진 사람들이 기다리고 있어요</p>
        </div>

        <div className="user-preferences-summary">
          <div className="preference-item">
            <span className="preference-icon">🎵</span>
            <span className="preference-text">{favoriteArtist}</span>
          </div>
          <div className="preference-item">
            <span className="preference-icon">🎬</span>
            <span className="preference-text">{favoriteMovie}</span>
          </div>
        </div>

        {lifeDirection && (
          <div className="life-direction-info">
            <p className="life-direction-text">
              🌟 <strong>당신과 이 사람들은</strong><br/>
              <span className="life-direction-highlight">'{lifeDirection.title}'</span>을 선택했어요
            </p>
          </div>
        )}

        <div className="matching-content">
          {/* 실시간 매칭 미리보기 */}
          <div className="matching-preview-section">
            <RoomMatchPreview 
              favoriteArtist={favoriteArtist}
              favoriteMovie={favoriteMovie}
              onJoinRoom={handleJoinRoom}
            />
          </div>

          {/* 버튼 섹션 */}
          <div className="matching-buttons">
            <button 
              type="button" 
              className="continue-btn secondary"
              onClick={onComplete}
            >
              나중에 둘러보기
            </button>
            <button 
              type="button" 
              className="continue-btn primary"
              onClick={() => handleJoinRoom('preview-room-1')}
            >
              이 모임에 참여하기 ✨
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MatchingPreviewView;