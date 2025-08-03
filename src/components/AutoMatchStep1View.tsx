import React, { useState, useEffect } from 'react';
import ProgressIndicator from './ProgressIndicator';
import './AutoMatchResultView.css';
import DevPageIndicator from './DevPageIndicator';
import { AuthService } from '../lib/auth';

interface LifeDirectionOption {
  id: number;
  title: string;
  description: string;
  category: string;
  icon: string;
}

interface AutoMatchStep1ViewProps {
  matchedCount: number;
  favoriteArtist: string;
  favoriteMovie: string;
  lifeDirection?: LifeDirectionOption;
  onNext: () => void;
  onBack: () => void;
  onShowPreferenceList?: () => void;
}

// 하드코딩된 가짜 함수들 제거됨 - 실제 데이터베이스 통계만 사용

const AutoMatchStep1View: React.FC<AutoMatchStep1ViewProps> = ({
  matchedCount,
  favoriteArtist,
  favoriteMovie,
  lifeDirection,
  onNext,
  onBack,
  onShowPreferenceList
}) => {
  // 실제 통계 데이터 상태 (초기값 0으로 시작)
  const [artistCount, setArtistCount] = useState(0);
  const [movieCount, setMovieCount] = useState(0);
  const [isLoadingStats, setIsLoadingStats] = useState(false);

  // 실제 통계 데이터 로드 (로그아웃 상태에서도 동작)
  useEffect(() => {
    const loadRealStats = async () => {
      setIsLoadingStats(true);
      try {
        // 아티스트 통계 조회 (공개 API)
        if (favoriteArtist) {
          try {
            const artistStats = await AuthService.getTopPreferences('artist', 100);
            const artistData = artistStats.top_items.find(
              (item: any) => item.artist_name === favoriteArtist
            );
            if (artistData) {
              setArtistCount(artistData.user_count);
            }
          } catch (error) {
            console.log('아티스트 통계 조회 실패, 기본값 사용');
          }
        }

        // 영화 통계 조회 (공개 API)
        if (favoriteMovie) {
          try {
            const movieStats = await AuthService.getTopPreferences('movie', 100);
            const movieData = movieStats.top_items.find(
              (item: any) => item.movie_name === favoriteMovie
            );
            if (movieData) {
              setMovieCount(movieData.user_count);
            }
          } catch (error) {
            console.log('영화 통계 조회 실패, 기본값 사용');
          }
        }

      } catch (error) {
        console.error('전체 통계 로드 실패:', error);
      } finally {
        setIsLoadingStats(false);
      }
    };

    // 1초 후에 실제 데이터 로드 (부드러운 전환 효과)
    const timer = setTimeout(loadRealStats, 1000);
    return () => clearTimeout(timer);
  }, [favoriteArtist, favoriteMovie]);
  return (
    <div className="auto-match-result-view">
      <DevPageIndicator pageNumber="4-1" pageName="발견결과통합" />
      <button className="back-btn" onClick={onBack}>← 뒤로</button>
      
      <ProgressIndicator 
        currentStep={1} 
        totalSteps={4} 
        stepTitles={['발견 & 상세정보', '행복한 상상', '알림 미리보기', '다음 단계']}
      />
      
      <div className="match-result-container">
        {/* 메인 메시지 */}
        <div className="match-success-header">
          <div className="success-icon">✨</div>
          <h1 className="success-title">발견 완료!</h1>
          <p className="success-subtitle">당신과 비슷한 사람들을 찾았어요</p>
        </div>


        {/* 상세 취향 정보 */}
        <div className="matched-preferences-detailed">
          <h3 className="section-title">🎭 공통 취향</h3>
          <div className="preference-cards">
            <div className="preference-card">
              <span className="preference-icon-large">🎵</span>
              <div className="preference-info">
                <span className="preference-label">좋아하는 아티스트</span>
                <span className="preference-value">{favoriteArtist}</span>
                <span className="preference-count">
                  {isLoadingStats ? '계산중...' : `${artistCount}명이 좋아해요`}
                </span>
              </div>
            </div>
            <div className="preference-card">
              <span className="preference-icon-large">🎬</span>
              <div className="preference-info">
                <span className="preference-label">좋아하는 영화</span>
                <span className="preference-value">{favoriteMovie}</span>
                <span className="preference-count">
                  {isLoadingStats ? '계산중...' : `${movieCount}명이 좋아해요`}
                </span>
              </div>
            </div>
          </div>
        </div>


        {/* 다른 사람들 취향 보기 버튼 */}
        {onShowPreferenceList && (
          <div className="preference-list-section">
            <button className="preference-list-btn" onClick={onShowPreferenceList}>
              👥 다른 사람들은 어떤 취향을 가지고 있을까?
            </button>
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

export default AutoMatchStep1View;