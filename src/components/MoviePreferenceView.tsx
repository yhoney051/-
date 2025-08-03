import React, { useState } from 'react';
import './MoviePreferenceView.css';

interface MoviePreferenceViewProps {
  onComplete: (favoriteMovie: string) => void;
  onBack: () => void;
  initialMovie?: string;
}

const MoviePreferenceView: React.FC<MoviePreferenceViewProps> = ({ 
  onComplete, 
  onBack, 
  initialMovie 
}) => {
  const [favoriteMovie, setFavoriteMovie] = useState(initialMovie || '');
  const [error, setError] = useState('');

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFavoriteMovie(e.target.value);
    if (error) {
      setError('');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!favoriteMovie.trim()) {
      setError('좋아하는 영화를 입력해주세요');
      return;
    }
    
    onComplete(favoriteMovie.trim());
  };

  return (
    <div className="movie-preference-view">
      <button className="back-btn" onClick={onBack}>← 뒤로</button>
      
      <div className="movie-container">
        <div className="movie-header">
          <div className="step-indicator">
            <span className="step-number">3</span>
            <span className="step-total">/ 4</span>
          </div>
          <h1 className="movie-title">좋아하는 영화를 알려주세요</h1>
          <p className="movie-subtitle">영화 취향을 통해 더 정확한 매칭을 도와드려요</p>
        </div>

        <div className="movie-content">
          <form onSubmit={handleSubmit} className="movie-form">
            <div className="form-group">
              <label className="form-label">
                🎬 좋아하는 영화
              </label>
              <input
                type="text"
                value={favoriteMovie}
                onChange={handleInputChange}
                placeholder="예: 라라랜드, 기생충, 어벤져스, 인터스텔라..."
                className={`form-input ${error ? 'error' : ''}`}
                autoFocus
              />
              {error && <span className="error-message">{error}</span>}
            </div>

            <div className="movie-suggestions">
              <p className="suggestions-title">인기 영화 예시</p>
              <div className="suggestions-grid">
                {['라라랜드', '기생충', '어벤져스', '인터스텔라', '타이타닉', '겨울왕국', '올드보이', '500일의 썸머'].map((movie) => (
                  <button
                    key={movie}
                    type="button"
                    className="suggestion-btn"
                    onClick={() => setFavoriteMovie(movie)}
                  >
                    {movie}
                  </button>
                ))}
              </div>
            </div>

            <button 
              type="submit" 
              className="continue-btn"
              disabled={!favoriteMovie.trim()}
            >
              다음 단계로 →
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default MoviePreferenceView;