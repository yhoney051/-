import React, { useState, useEffect } from 'react';
import './SignUpView.css';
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

interface SignUpViewProps {
  onBack: () => void;
  onSignUpComplete: (userInfo: UserInfo) => void;
  onGoToLogin?: () => void;
  initialLifeDirection?: LifeDirectionOption;
  initialFavoriteArtist?: string;
  initialFavoriteMovie?: string;
}

const SignUpView: React.FC<SignUpViewProps> = ({ onBack, onSignUpComplete, onGoToLogin, initialLifeDirection, initialFavoriteArtist, initialFavoriteMovie }) => {
  const [formData, setFormData] = useState({
    nickname: '',
    favoriteArtist: initialFavoriteArtist || '',
    favoriteMovie: initialFavoriteMovie || '',
    email: '',
    password: '',
    confirmPassword: ''
  });

  const [selectedLifeDirection, setSelectedLifeDirection] = useState<number | null>(
    initialLifeDirection ? initialLifeDirection.id : null
  );

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [lifeDirections, setLifeDirections] = useState<LifeDirection[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingDirections, setIsLoadingDirections] = useState(true);
  const [isCheckingEmail, setIsCheckingEmail] = useState(false);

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

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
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

  // 이메일 중복 체크
  const checkEmailDuplicate = async (email: string) => {
    if (!email || !/\S+@\S+\.\S+/.test(email)) return;
    
    setIsCheckingEmail(true);
    try {
      const exists = await AuthService.checkEmailExists(email);
      if (exists) {
        setErrors(prev => ({
          ...prev,
          email: '이미 사용 중인 이메일입니다.'
        }));
      }
    } catch (error) {
      console.error('이메일 중복 확인 오류:', error);
    } finally {
      setIsCheckingEmail(false);
    }
  };

  // 이메일 입력 완료 시 중복 체크
  const handleEmailBlur = () => {
    if (formData.email && !errors.email) {
      checkEmailDuplicate(formData.email);
    }
  };

  const handleLifeDirectionSelect = (optionId: number) => {
    setSelectedLifeDirection(optionId);
    // 에러 클리어
    if (errors.lifeDirection) {
      setErrors(prev => ({
        ...prev,
        lifeDirection: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!selectedLifeDirection) {
      newErrors.lifeDirection = '가치관을 반드시 선택해야 회원가입이 가능합니다';
    }
    if (!formData.nickname.trim()) {
      newErrors.nickname = '닉네임을 입력해주세요';
    }
    if (!formData.favoriteArtist.trim()) {
      newErrors.favoriteArtist = '좋아하는 아티스트를 입력해주세요';
    }
    if (!formData.favoriteMovie.trim()) {
      newErrors.favoriteMovie = '좋아하는 영화를 입력해주세요';
    }
    if (!formData.email.trim()) {
      newErrors.email = '이메일을 입력해주세요';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = '올바른 이메일 형식을 입력해주세요';
    }
    if (!formData.password.trim()) {
      newErrors.password = '비밀번호를 입력해주세요';
    } else if (formData.password.length < 6) {
      newErrors.password = '비밀번호는 6자 이상이어야 합니다';
    }
    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = '비밀번호가 일치하지 않습니다';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) {
      // 가치관이 선택되지 않았다면 해당 섹션으로 스크롤
      if (!selectedLifeDirection) {
        const lifeDirectionSection = document.querySelector('.life-direction-options');
        if (lifeDirectionSection) {
          lifeDirectionSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }
      return;
    }

    setIsLoading(true);
    try {
      // 회원가입 실행
      const result = await AuthService.signUp({
        email: formData.email,
        password: formData.password,
        name: formData.nickname,
        favoriteArtist: formData.favoriteArtist,
        favoriteMovie: formData.favoriteMovie,
      });

      if (result.user && selectedLifeDirection) {
        // 가치관 선택 저장
        await AuthService.saveUserLifeDirection(result.user.id, selectedLifeDirection);
      }

      // 성공 시 사용자 정보 전달
      const userInfo: UserInfo = {
        nickname: formData.nickname,
        email: formData.email,
        favoriteArtist: formData.favoriteArtist,
        favoriteMovie: formData.favoriteMovie,
      };
      
      onSignUpComplete(userInfo);
    } catch (error: any) {
      console.error('회원가입 실패:', error);
      
      // Supabase 에러 메시지에 따른 한국어 변환
      let errorMessage = '회원가입에 실패했습니다. 다시 시도해주세요.';
      
      if (error.message?.includes('already registered') || error.message?.includes('User already registered')) {
        errorMessage = '이미 가입된 이메일입니다. 로그인을 시도해보세요.';
      } else if (error.message?.includes('Invalid email')) {
        errorMessage = '올바른 이메일 형식이 아닙니다.';
      } else if (error.message?.includes('Password should be at least')) {
        errorMessage = '비밀번호는 최소 6자 이상이어야 합니다.';
      } else if (error.message?.includes('Email rate limit exceeded')) {
        errorMessage = '너무 많은 시도가 있었습니다. 잠시 후 다시 시도해주세요.';
      }
      
      setErrors({
        submit: errorMessage
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="signup-view">
      <button className="back-btn" onClick={onBack}>← 뒤로</button>
      
      <div className="signup-container">
        <div className="signup-header">
          <h1 className="signup-title">모임 참여하기</h1>
          <p className="signup-subtitle">가치관 궤도 모임에 참여하려면 회원가입이 필요해요</p>
        </div>

        <form className="signup-form" onSubmit={handleSubmit}>
          {/* 가치관 선택 섹션 */}
          <div className="form-section">
            <h3 className="section-title">나의 가치관 <span style={{color: '#ef4444'}}>*</span></h3>
            <p className="section-subtitle">당신이 가장 중요하게 생각하는 삶의 방향을 선택해주세요 (필수)</p>
            {errors.lifeDirection && <span className="error-message">{errors.lifeDirection}</span>}
            
            <div className={`life-direction-options ${errors.lifeDirection ? 'error' : ''}`}>
              {isLoadingDirections ? (
                <div style={{textAlign: 'center', padding: '2rem'}}>가치관 목록을 불러오는 중...</div>
              ) : (
                lifeDirections.map((option) => (
                <div
                  key={option.id}
                  className={`life-direction-card ${selectedLifeDirection === option.id ? 'selected' : ''}`}
                  onClick={() => handleLifeDirectionSelect(option.id)}
                >
                  <div className="option-icon-category">
                    <span className="option-icon">{option.icon}</span>
                    <span className="option-category">{option.category}</span>
                  </div>
                  <div className="option-content">
                    <h4 className="option-title">{option.title}</h4>
                    <p className="option-description">{option.description}</p>
                  </div>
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

          {/* 개인정보 섹션 */}
          <div className="form-section">
            <h3 className="section-title">기본정보</h3>
            
            <div className="form-group">
              <label className="form-label">닉네임</label>
              <input
                type="text"
                name="nickname"
                value={formData.nickname}
                onChange={handleInputChange}
                className={`form-input ${errors.nickname ? 'error' : ''}`}
                placeholder="사용할 닉네임을 입력해주세요"
                maxLength={20}
              />
              {errors.nickname && <span className="error-message">{errors.nickname}</span>}
            </div>
          </div>

          {/* 취향 섹션 */}
          <div className="form-section">
            <h3 className="section-title">나의 취향</h3>
            
            <div className="form-group">
              <label className="form-label">좋아하는 아티스트</label>
              <input
                type="text"
                name="favoriteArtist"
                value={formData.favoriteArtist}
                onChange={handleInputChange}
                className={`form-input ${errors.favoriteArtist ? 'error' : ''}`}
                placeholder="좋아하는 가수나 아티스트를 입력해주세요"
                maxLength={50}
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
                className={`form-input ${errors.favoriteMovie ? 'error' : ''}`}
                placeholder="좋아하는 영화나 드라마를 입력해주세요"
                maxLength={50}
              />
              {errors.favoriteMovie && <span className="error-message">{errors.favoriteMovie}</span>}
            </div>
          </div>

          {/* 계정정보 섹션 */}
          <div className="form-section">
            <h3 className="section-title">계정정보</h3>
            
            <div className="form-group">
              <label className="form-label">이메일</label>
              <div className="input-with-status">
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  onBlur={handleEmailBlur}
                  className={`form-input ${errors.email ? 'error' : ''}`}
                  placeholder="이메일 주소를 입력해주세요"
                />
                {isCheckingEmail && (
                  <div className="input-status checking">
                    <span className="status-spinner">⏳</span>
                    <span>중복 확인 중...</span>
                  </div>
                )}
                {formData.email && !errors.email && !isCheckingEmail && (
                  <div className="input-status available">
                    <span className="status-icon">✅</span>
                    <span>사용 가능한 이메일입니다</span>
                  </div>
                )}
              </div>
              {errors.email && <span className="error-message">{errors.email}</span>}
            </div>

            <div className="form-group">
              <label className="form-label">비밀번호</label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleInputChange}
                className={`form-input ${errors.password ? 'error' : ''}`}
                placeholder="6자 이상의 비밀번호를 입력해주세요"
                autoComplete="new-password"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck="false"
              />
              {errors.password && <span className="error-message">{errors.password}</span>}
            </div>

            <div className="form-group">
              <label className="form-label">비밀번호 확인</label>
              <input
                type="password"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleInputChange}
                className={`form-input ${errors.confirmPassword ? 'error' : ''}`}
                placeholder="비밀번호를 다시 입력해주세요"
                autoComplete="new-password"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck="false"
              />
              {errors.confirmPassword && <span className="error-message">{errors.confirmPassword}</span>}
            </div>
          </div>

          {errors.submit && <div className="error-message" style={{marginBottom: '1rem', textAlign: 'center'}}>{errors.submit}</div>}
          
          <button 
            type="submit" 
            className="signup-btn" 
            disabled={isLoading || isLoadingDirections || !selectedLifeDirection}
          >
            {isLoading ? '회원가입 중...' : 
             !selectedLifeDirection ? '가치관을 선택하고 회원가입하기' : 
             '회원가입하고 모임 참여하기'}
          </button>
        </form>

        <div className="login-link">
          <p>이미 회원이신가요? <span className="login-text" onClick={onGoToLogin} style={{cursor: 'pointer'}}>로그인하기</span></p>
        </div>
      </div>
    </div>
  );
};

export default SignUpView; 