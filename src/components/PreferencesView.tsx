import React, { useState } from 'react';
import './PreferencesView.css';
import RoomMatchPreview from './RoomMatchPreview';

interface PreferencesData {
  favoriteArtist: string;
  favoriteMovie: string;
}

interface PreferencesViewProps {
  onComplete: (preferences: PreferencesData) => void;
  onJoinRoom: (roomId: string, preferences: PreferencesData) => void;
  onBack: () => void;
  initialPreferences?: PreferencesData;
}

const PreferencesView: React.FC<PreferencesViewProps> = ({ onComplete, onJoinRoom, onBack, initialPreferences }) => {
  const [formData, setFormData] = useState<PreferencesData>({
    favoriteArtist: initialPreferences?.favoriteArtist || '',
    favoriteMovie: initialPreferences?.favoriteMovie || ''
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // 에러 클리어
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.favoriteArtist.trim()) {
      newErrors.favoriteArtist = '좋아하는 아티스트를 입력해주세요';
    }

    if (!formData.favoriteMovie.trim()) {
      newErrors.favoriteMovie = '좋아하는 영화를 입력해주세요';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (validateForm()) {
      onComplete(formData);
    }
  };

  const handleJoinRoom = (roomId: string) => {
    if (validateForm()) {
      onJoinRoom(roomId, formData);
    }
  };

  return (
    <div className="preferences-view">
      <button className="back-btn" onClick={onBack}>← 뒤로</button>
      
      <div className="preferences-container">
        <div className="preferences-header">
          <h1 className="preferences-title">취향을 알려주세요</h1>
          <p className="preferences-subtitle">당신의 문화적 취향을 입력하면 맞는 모임을 추천해드려요</p>
        </div>

        <div className="preferences-content">
          {/* 취향 입력 폼 */}
          <form onSubmit={handleSubmit} className="preferences-form">
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">
                  🎵 좋아하는 아티스트
                </label>
                <input
                  type="text"
                  name="favoriteArtist"
                  value={formData.favoriteArtist}
                  onChange={handleInputChange}
                  placeholder="예: 아이유, BTS, 폴킴..."
                  className={`form-input ${errors.favoriteArtist ? 'error' : ''}`}
                />
                {errors.favoriteArtist && <span className="error-message">{errors.favoriteArtist}</span>}
              </div>

              <div className="form-group">
                <label className="form-label">
                  🎬 좋아하는 영화
                </label>
                <input
                  type="text"
                  name="favoriteMovie"
                  value={formData.favoriteMovie}
                  onChange={handleInputChange}
                  placeholder="예: 라라랜드, 어벤져스, 기생충..."
                  className={`form-input ${errors.favoriteMovie ? 'error' : ''}`}
                />
                {errors.favoriteMovie && <span className="error-message">{errors.favoriteMovie}</span>}
              </div>
            </div>
          </form>

          {/* 실시간 매칭 미리보기 */}
          <div className="preferences-preview-section">
            <RoomMatchPreview 
              favoriteArtist={formData.favoriteArtist}
              favoriteMovie={formData.favoriteMovie}
              onJoinRoom={handleJoinRoom}
            />
          </div>

          {/* 버튼 섹션 */}
          <div className="preferences-buttons">
            <button 
              type="button" 
              className="continue-btn secondary"
              onClick={handleSubmit}
            >
              나중에 둘러보기
            </button>
            <button 
              type="button" 
              className="continue-btn primary"
              onClick={() => {
                if (validateForm() && formData.favoriteArtist && formData.favoriteMovie) {
                  handleJoinRoom('preview-room-1');
                }
              }}
              disabled={!formData.favoriteArtist || !formData.favoriteMovie}
            >
              이 모임에 참여하기 ✨
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PreferencesView; 