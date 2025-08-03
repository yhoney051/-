import React, { useState } from 'react';
import './LoginView.css';
import { AuthService } from '../lib/auth';

interface UserInfo {
  nickname: string;
  email: string;
  favoriteArtist: string;
  favoriteMovie: string;
}

interface LoginViewProps {
  onBack: () => void;
  onLoginComplete: (userInfo: UserInfo) => void;
  onGoToSignUp: () => void;
}

const LoginView: React.FC<LoginViewProps> = ({ onBack, onLoginComplete, onGoToSignUp }) => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);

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

    if (!formData.email.trim()) {
      newErrors.email = '이메일을 입력해주세요';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = '올바른 이메일 형식을 입력해주세요';
    }

    if (!formData.password.trim()) {
      newErrors.password = '비밀번호를 입력해주세요';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setIsLoading(true);
    
    try {
      console.log('로그인 시도:', formData.email);
      
      // 실제 로그인 API 호출
      const result = await AuthService.login({
        email: formData.email,
        password: formData.password
      });
      
      console.log('로그인 결과:', result);
      
      if (result.user) {
        // 사용자 프로필 정보 가져오기
        const profile = await AuthService.getUserProfile(result.user.id);
        
        if (profile) {
          const userInfo: UserInfo = {
            nickname: profile.name,
            email: result.user.email || '',
            favoriteArtist: profile.favorite_artist || '',
            favoriteMovie: profile.favorite_movie || ''
          };
          onLoginComplete(userInfo);
        } else {
          // 프로필이 없어도 기본 사용자 정보로 로그인 진행
          const userInfo: UserInfo = {
            nickname: '사용자',
            email: result.user.email || '',
            favoriteArtist: '',
            favoriteMovie: ''
          };
          onLoginComplete(userInfo);
        }
      } else {
        setErrors({ general: '로그인에 실패했습니다' });
      }
    } catch (error: any) {
      console.error('로그인 오류:', error);
      
      // Supabase 에러 메시지에 따른 한국어 변환
      let errorMessage = '이메일 또는 비밀번호가 잘못되었습니다';
      
      if (error.message?.includes('Invalid login credentials')) {
        errorMessage = '이메일 또는 비밀번호가 일치하지 않습니다';
      } else if (error.message?.includes('Email not confirmed')) {
        // AuthService에서 이미 처리되었으므로 더 이상 필요 없음
        errorMessage = 'AuthService에서 이메일 인증 우회 처리 실패';
      } else if (error.message?.includes('Too many requests')) {
        errorMessage = '너무 많은 로그인 시도가 있었습니다. 잠시 후 다시 시도해주세요';
      } else if (error.message?.includes('User not found')) {
        errorMessage = '등록되지 않은 이메일입니다. 회원가입을 진행해주세요';
      }
      
      setErrors({ general: errorMessage });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-view">
      <button className="back-btn" onClick={onBack}>← 뒤로</button>
      
      <div className="login-container">
        <div className="login-header">
          <h1 className="login-title">로그인</h1>
          <p className="login-subtitle">가치관 궤도 모임에 참여하세요</p>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          {errors.general && (
            <div className="error-banner">
              {errors.general}
            </div>
          )}

          <div className="form-group">
            <label className="form-label">이메일</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              className={`form-input ${errors.email ? 'error' : ''}`}
              placeholder="이메일 주소를 입력해주세요"
              disabled={isLoading}
            />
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
              placeholder="비밀번호를 입력해주세요"
              disabled={isLoading}
            />
            {errors.password && <span className="error-message">{errors.password}</span>}
          </div>

          <button 
            type="submit" 
            className={`login-btn ${isLoading ? 'loading' : ''}`}
            disabled={isLoading}
          >
            {isLoading ? '로그인 중...' : '로그인'}
          </button>
        </form>

        <div className="demo-accounts">
          <h4>데모 계정</h4>
          <p>test@example.com / 123456</p>
          <p>user@test.com / password</p>
        </div>

        <div className="signup-link">
          <p>
            아직 회원이 아니신가요? 
            <button 
              type="button" 
              className="signup-text" 
              onClick={onGoToSignUp}
              disabled={isLoading}
            >
              회원가입하기
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginView; 