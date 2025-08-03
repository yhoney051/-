import React, { useState } from 'react';
import './ArtistPreferenceView.css';
import DevPageIndicator from './DevPageIndicator';

interface ArtistPreferenceViewProps {
  onComplete: (favoriteArtist: string) => void;
  onBack: () => void;
  initialArtist?: string;
}

const ArtistPreferenceView: React.FC<ArtistPreferenceViewProps> = ({ 
  onComplete, 
  onBack, 
  initialArtist 
}) => {
  const [favoriteArtist, setFavoriteArtist] = useState(initialArtist || '');
  const [error, setError] = useState('');

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFavoriteArtist(e.target.value);
    if (error) {
      setError('');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!favoriteArtist.trim()) {
      setError('좋아하는 아티스트를 입력해주세요');
      return;
    }
    
    onComplete(favoriteArtist.trim());
  };

  return (
    <div className="artist-preference-view">
      <DevPageIndicator pageNumber="2" pageName="아티스트선택" />
      <button className="back-btn" onClick={onBack}>← 뒤로</button>
      
      <div className="artist-container">
        <div className="artist-header">
          <div className="step-indicator">
            <span className="step-number">2</span>
            <span className="step-total">/ 4</span>
          </div>
          <h1 className="artist-title">좋아하는 아티스트를 알려주세요</h1>
          <p className="artist-subtitle">당신의 음악 취향을 통해 비슷한 사람들을 찾아드려요</p>
        </div>

        <div className="artist-content">
          <form onSubmit={handleSubmit} className="artist-form">
            <div className="form-group">
              <label className="form-label">
                🎵 좋아하는 아티스트
              </label>
              <input
                type="text"
                value={favoriteArtist}
                onChange={handleInputChange}
                placeholder="예: 아이유, BTS, 폴킴, 잔나비..."
                className={`form-input ${error ? 'error' : ''}`}
                autoFocus
              />
              {error && <span className="error-message">{error}</span>}
            </div>

            <div className="artist-suggestions">
              <p className="suggestions-title">인기 아티스트 예시</p>
              <div className="suggestions-grid">
                {['아이유', 'BTS', '폴킴', '잔나비', '블랙핑크', '뉴진스', '태연', '데이식스'].map((artist) => (
                  <button
                    key={artist}
                    type="button"
                    className="suggestion-btn"
                    onClick={() => setFavoriteArtist(artist)}
                  >
                    {artist}
                  </button>
                ))}
              </div>
            </div>

            <button 
              type="submit" 
              className="continue-btn"
              disabled={!favoriteArtist.trim()}
            >
              다음 단계로 →
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ArtistPreferenceView;