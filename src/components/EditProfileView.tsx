import React, { useState, useEffect } from 'react';
import './EditProfileView.css';
import { AuthService } from '../lib/auth';
import { LifeDirection } from '../lib/supabase';

interface LifeDirectionOption {
  id: number;
  title: string;
  description: string;
  category: string;
  icon: string;
}

interface UserInfo {
  nickname: string;
  email: string;
  favoriteArtist: string;
  favoriteMovie: string;
}

interface EditProfileViewProps {
  userInfo: UserInfo;
  lifeDirection?: LifeDirectionOption;
  userId: string;
  onSave: (updatedInfo: UserInfo, updatedLifeDirection?: LifeDirectionOption) => void;
  onCancel: () => void;
}

const EditProfileView: React.FC<EditProfileViewProps> = ({ 
  userInfo, 
  lifeDirection, 
  userId,
  onSave, 
  onCancel 
}) => {
  const [formData, setFormData] = useState({
    nickname: userInfo.nickname,
    favoriteArtist: userInfo.favoriteArtist,
    favoriteMovie: userInfo.favoriteMovie
  });

  const [selectedLifeDirection, setSelectedLifeDirection] = useState<number | null>(
    lifeDirection ? lifeDirection.id : null
  );
  const [lifeDirections, setLifeDirections] = useState<LifeDirection[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingDirections, setIsLoadingDirections] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // 가치관 목록 로드
  useEffect(() => {
    const loadLifeDirections = async () => {
      try {
        const directions = await AuthService.getLifeDirections();
        setLifeDirections(directions);
      } catch (error) {
        console.error('가치관 목록 로드 실패:', error);
      } finally {
        setIsLoadingDirections(false);
      }
    };

    loadLifeDirections();
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // 에러 클리어
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleLifeDirectionSelect = (directionId: number) => {
    setSelectedLifeDirection(directionId);
    if (errors.lifeDirection) {
      setErrors(prev => ({ ...prev, lifeDirection: '' }));
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.nickname.trim()) {
      newErrors.nickname = '이름을 입력해주세요';
    }
    if (!formData.favoriteArtist.trim()) {
      newErrors.favoriteArtist = '좋아하는 아티스트를 입력해주세요';
    }
    if (!formData.favoriteMovie.trim()) {
      newErrors.favoriteMovie = '좋아하는 영화를 입력해주세요';
    }
    if (!selectedLifeDirection) {
      newErrors.lifeDirection = '가치관을 선택해주세요';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) return;

    setIsLoading(true);
    try {
      // 프로필 업데이트
      await AuthService.updateProfile(userId, {
        name: formData.nickname,
        favorite_artist: formData.favoriteArtist,
        favorite_movie: formData.favoriteMovie,
      });

      // 가치관 업데이트
      if (selectedLifeDirection) {
        await AuthService.saveUserLifeDirection(userId, selectedLifeDirection);
      }

      // 업데이트된 정보 전달
      const updatedUserInfo: UserInfo = {
        ...userInfo,
        nickname: formData.nickname,
        favoriteArtist: formData.favoriteArtist,
        favoriteMovie: formData.favoriteMovie,
      };

      const updatedLifeDirection = lifeDirections.find(ld => ld.id === selectedLifeDirection);

      onSave(updatedUserInfo, updatedLifeDirection ? {
        id: updatedLifeDirection.id,
        title: updatedLifeDirection.title,
        description: updatedLifeDirection.description,
        category: updatedLifeDirection.category,
        icon: updatedLifeDirection.icon
      } : undefined);
    } catch (error: any) {
      console.error('프로필 업데이트 실패:', error);
      setErrors({ submit: '프로필 업데이트에 실패했습니다. 다시 시도해주세요.' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="edit-profile-view">
      <div className="edit-profile-header">
        <button className="cancel-btn" onClick={onCancel}>취소</button>
        <h1 className="edit-profile-title">프로필 수정</h1>
        <button 
          className="save-btn" 
          onClick={handleSave}
          disabled={isLoading || isLoadingDirections}
        >
          {isLoading ? '저장 중...' : '저장'}
        </button>
      </div>

      <div className="edit-profile-container">
        {/* 기본 정보 섹션 */}
        <div className="edit-section">
          <h2 className="section-title">기본 정보</h2>
          
          <div className="form-group">
            <label className="form-label">이름</label>
            <input
              type="text"
              name="nickname"
              value={formData.nickname}
              onChange={handleInputChange}
              className="form-input"
              placeholder="이름을 입력하세요"
            />
            {errors.nickname && <span className="error-message">{errors.nickname}</span>}
          </div>

          <div className="form-group">
            <label className="form-label">이메일</label>
            <input
              type="email"
              value={userInfo.email}
              className="form-input disabled"
              disabled
              title="이메일은 변경할 수 없습니다"
            />
          </div>
        </div>

        {/* 가치관 섹션 */}
        <div className="edit-section">
          <h2 className="section-title">나의 가치관</h2>
          {errors.lifeDirection && <span className="error-message">{errors.lifeDirection}</span>}
          
          <div className="life-direction-options">
            {isLoadingDirections ? (
              <div className="loading-message">가치관 목록을 불러오는 중...</div>
            ) : (
              lifeDirections.map((option) => (
                <div
                  key={option.id}
                  className={`life-direction-card ${selectedLifeDirection === option.id ? 'selected' : ''}`}
                  onClick={() => handleLifeDirectionSelect(option.id)}
                >
                  <div className="option-header">
                    <span className="option-icon">{option.icon}</span>
                    <span className="option-category">{option.category}</span>
                  </div>
                  <h3 className="option-title">{option.title}</h3>
                  <p className="option-description">{option.description}</p>
                  <div className="option-checkbox">
                    {selectedLifeDirection === option.id && (
                      <div className="checkmark">✓</div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* 취향 섹션 */}
        <div className="edit-section">
          <h2 className="section-title">나의 취향</h2>
          
          <div className="form-group">
            <label className="form-label">좋아하는 아티스트</label>
            <input
              type="text"
              name="favoriteArtist"
              value={formData.favoriteArtist}
              onChange={handleInputChange}
              className="form-input"
              placeholder="예: 아이유, BTS, 태연 등"
            />
            {errors.favoriteArtist && <span className="error-message">{errors.favoriteArtist}</span>}
          </div>

          <div className="form-group">
            <label className="form-label">좋아하는 영화</label>
            <input
              type="text"
              name="favoriteMovie"
              value={formData.favoriteMovie}
              onChange={handleInputChange}
              className="form-input"
              placeholder="예: 라라랜드, 인터스텔라, 기생충 등"
            />
            {errors.favoriteMovie && <span className="error-message">{errors.favoriteMovie}</span>}
          </div>
        </div>

        {errors.submit && (
          <div className="error-message submit-error">{errors.submit}</div>
        )}
      </div>
    </div>
  );
};

export default EditProfileView; 