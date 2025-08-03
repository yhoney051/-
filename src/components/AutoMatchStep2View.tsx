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

interface AutoMatchStep2ViewProps {
  favoriteArtist: string;
  favoriteMovie: string;
  lifeDirection?: LifeDirectionOption;
  onNext: () => void;
  onBack: () => void;
}

const AutoMatchStep2View: React.FC<AutoMatchStep2ViewProps> = ({
  favoriteArtist,
  favoriteMovie,
  lifeDirection,
  onNext,
  onBack
}) => {
  // 각 취향별 사람 수 계산 (실제로는 API에서 가져와야 함)
  const getArtistMatchCount = (artist: string) => {
    // 임시로 아티스트명 길이와 해시를 이용해 랜덤하게 생성
    const hash = artist.split('').reduce((a, b) => a + b.charCodeAt(0), 0);
    return Math.floor((hash % 50) + 20); // 20-70명 사이
  };

  const getMovieMatchCount = (movie: string) => {
    // 임시로 영화명 길이와 해시를 이용해 랜덤하게 생성
    const hash = movie.split('').reduce((a, b) => a + b.charCodeAt(0), 0);
    return Math.floor((hash % 45) + 15); // 15-60명 사이
  };

  const getLifeDirectionMatchCount = (title: string) => {
    // 가치관은 보통 더 많은 사람이 공유
    const hash = title.split('').reduce((a, b) => a + b.charCodeAt(0), 0);
    return Math.floor((hash % 80) + 40); // 40-120명 사이
  };

  const artistCount = getArtistMatchCount(favoriteArtist);
  const movieCount = getMovieMatchCount(favoriteMovie);
  const lifeDirectionCount = lifeDirection ? getLifeDirectionMatchCount(lifeDirection.title) : 0;
  return (
    <div className="auto-match-result-view">
      <DevPageIndicator pageNumber="4-2" pageName="발견결과2단계" />
      <button className="back-btn" onClick={onBack}>← 뒤로</button>
      
      <ProgressIndicator 
        currentStep={2} 
        totalSteps={4} 
        stepTitles={['발견 결과', '상세 정보', '행복한 상상', '다음 단계']}
      />
      
      <div className="match-result-container">
        <div className="match-details-header">
          <h2 className="details-title">어떤 부분이 통하나요?</h2>
        </div>

        {/* 매칭된 취향 정보 */}
        <div className="matched-preferences-detailed">
          <h3 className="section-title">🎭 공통 취향</h3>
          <div className="preference-cards">
            <div className="preference-card">
              <span className="preference-icon-large">🎵</span>
              <div className="preference-info">
                <span className="preference-label">좋아하는 아티스트</span>
                <span className="preference-value">{favoriteArtist}</span>
                <span className="preference-count">{artistCount}명이 좋아해요</span>
              </div>
            </div>
            <div className="preference-card">
              <span className="preference-icon-large">🎬</span>
              <div className="preference-info">
                <span className="preference-label">좋아하는 영화</span>
                <span className="preference-value">{favoriteMovie}</span>
                <span className="preference-count">{movieCount}명이 좋아해요</span>
              </div>
            </div>
          </div>
        </div>

        {/* 가치관 정보 */}
        {lifeDirection && (
          <div className="matched-values-detailed">
            <h3 className="section-title">💫 공통 가치관</h3>
            <div className="values-card">
              <span className="values-icon-large">🌟</span>
              <div className="values-info">
                <span className="values-label">중요하게 생각하는 것</span>
                <span className="values-value">{lifeDirection.title}</span>
                <span className="values-count">{lifeDirectionCount}명이 공감해요</span>
                <span className="values-description">{lifeDirection.description}</span>
              </div>
            </div>
          </div>
        )}

        {/* 다음 버튼 */}
        <div className="continue-section">
          <button className="continue-btn" onClick={onNext}>
            다음 단계 →
          </button>
        </div>
      </div>
    </div>
  );
};

export default AutoMatchStep2View;