import React from 'react';
import './AutoMatchResultView.css';

interface LifeDirectionOption {
  id: number;
  title: string;
  description: string;
  category: string;
  icon: string;
}

interface AutoMatchResultViewProps {
  favoriteArtist: string;
  favoriteMovie: string;
  lifeDirection?: LifeDirectionOption;
  matchedCount: number;
  suggestedLocation: string;
  onContinue: () => void;
  onBack: () => void;
}

const AutoMatchResultView: React.FC<AutoMatchResultViewProps> = ({
  favoriteArtist,
  favoriteMovie,
  lifeDirection,
  matchedCount,
  suggestedLocation,
  onContinue,
  onBack
}) => {
  return (
    <div className="auto-match-result-view">
      <button className="back-btn" onClick={onBack}>← 뒤로</button>
      
      <div className="match-result-container">
        {/* 메인 메시지 */}
        <div className="match-success-header">
          <div className="success-icon">✨</div>
          <h1 className="success-title">당신과 비슷한 사람들을 찾았어요!</h1>
        </div>

        {/* 매칭된 취향 정보 */}
        <div className="matched-preferences">
          <div className="preference-item">
            <span className="preference-icon">🎵</span>
            <span className="preference-text">{favoriteArtist}</span>
          </div>
          <div className="preference-item">
            <span className="preference-icon">🎬</span>
            <span className="preference-text">{favoriteMovie}</span>
          </div>
        </div>

        {/* 가치관 정보 */}
        {lifeDirection && (
          <div className="matched-values">
            <div className="values-highlight">
              <span className="values-icon">🌟</span>
              <span className="values-text">
                '{lifeDirection.title}을 중요하게 생각하는 사람들'
              </span>
            </div>
          </div>
        )}

        {/* 매칭 통계 */}
        <div className="match-stats">
          <div className="stat-item">
            <span className="stat-number">{matchedCount}명</span>
            <span className="stat-label">비슷한 취향의 사람들</span>
          </div>
        </div>

        {/* 위치 정보 및 감정적 메시지 */}
        <div className="location-message">
          <div className="location-icon">📍</div>
          <p className="location-text">
            <span className="location-name">{suggestedLocation}</span>에서 언젠가 만나게 될 수도 있어요 :)
          </p>
        </div>

        {/* 계속하기 버튼 */}
        <div className="continue-section">
          <button className="continue-btn" onClick={onContinue}>
            계속 →
          </button>
        </div>
      </div>
    </div>
  );
};

export default AutoMatchResultView;