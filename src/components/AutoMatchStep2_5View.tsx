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

interface AutoMatchStep2_5ViewProps {
  favoriteArtist: string;
  favoriteMovie: string;
  lifeDirection?: LifeDirectionOption;
  onNext: () => void;
  onBack: () => void;
}

const AutoMatchStep2_5View: React.FC<AutoMatchStep2_5ViewProps> = ({
  favoriteArtist,
  favoriteMovie,
  lifeDirection,
  onNext,
  onBack
}) => {
  return (
    <div className="auto-match-result-view">
      <DevPageIndicator pageNumber="4-2" pageName="행복한상상" />
      <button className="back-btn" onClick={onBack}>← 뒤로</button>
      
      <ProgressIndicator 
        currentStep={2} 
        totalSteps={4} 
        stepTitles={['발견 & 상세정보', '행복한 상상', '알림 미리보기', '다음 단계']}
      />
      
      <div className="match-result-container">
        <div className="imagination-header">
          <div className="imagination-icon">✨</div>
          <h2 className="imagination-title">이런 만남을 상상해보세요</h2>
          <p className="imagination-subtitle">같은 취향을 가진 사람들과의 즐거운 시간</p>
        </div>

        {/* 상상 시나리오들 */}
        <div className="imagination-scenarios">
          <div className="scenario-card">
            <div className="scenario-icon">🎵</div>
            <div className="scenario-content">
              <h3 className="scenario-title">{favoriteArtist} 이야기로 시작되는 대화</h3>
              <p className="scenario-description">
                "저도 {favoriteArtist} 정말 좋아해요! 어떤 곡을 가장 좋아하세요?"<br/>
                자연스럽게 이어지는 음악 취향 대화 ♪
              </p>
            </div>
          </div>

          <div className="scenario-card">
            <div className="scenario-icon">🎬</div>
            <div className="scenario-content">
              <h3 className="scenario-title">{favoriteMovie} 감상평 나누기</h3>
              <p className="scenario-description">
                "그 장면에서 정말 감동받았어요!" <br/>
                같은 영화를 본 사람만 알 수 있는 특별한 공감 🎭
              </p>
            </div>
          </div>

          {lifeDirection && (
            <div className="scenario-card featured">
              <div className="scenario-icon">💫</div>
              <div className="scenario-content">
                <h3 className="scenario-title">'{lifeDirection.title}'에 대한 깊은 이야기</h3>
                <p className="scenario-description">
                  서로의 가치관이 통하는 사람들과<br/>
                  진솔한 대화를 나누는 특별한 시간 ✨
                </p>
              </div>
            </div>
          )}
        </div>


        {/* 다음 버튼 */}
        <div className="continue-section">
          <button className="continue-btn imagination-btn" onClick={onNext}>
            <span className="btn-icon">🌟</span>
            이런 만남, 기대돼요!
          </button>
        </div>
      </div>
    </div>
  );
};

export default AutoMatchStep2_5View;