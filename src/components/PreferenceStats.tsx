import React, { useState, useEffect } from 'react';
import { AuthService } from '../lib/auth';
import type { UserPreferenceStats } from '../lib/supabase';
import './PreferenceStats.css';

interface PreferenceStatsProps {
  userId: string;
  showTitle?: boolean;
  compact?: boolean;
}

const PreferenceStats: React.FC<PreferenceStatsProps> = ({ 
  userId, 
  showTitle = true, 
  compact = false 
}) => {
  const [stats, setStats] = useState<UserPreferenceStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadStats();
  }, [userId]);

  const loadStats = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const statsData = await AuthService.getUserPreferenceStats(userId);
      
      if (statsData) {
        setStats(statsData);
      } else {
        setError('통계 데이터를 불러올 수 없습니다.');
      }
    } catch (err) {
      console.error('통계 로드 오류:', err);
      setError('통계 데이터 로드 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const formatPercentage = (num: number) => {
    return `${num.toFixed(1)}%`;
  };

  const getPopularityLevel = (percentage: number) => {
    if (percentage >= 20) return { level: 'high', text: '매우 인기', color: '#e74c3c' };
    if (percentage >= 10) return { level: 'medium-high', text: '인기', color: '#f39c12' };
    if (percentage >= 5) return { level: 'medium', text: '보통', color: '#f1c40f' };
    if (percentage >= 1) return { level: 'low', text: '독특함', color: '#3498db' };
    return { level: 'rare', text: '희귀함', color: '#9b59b6' };
  };

  if (loading) {
    return (
      <div className={`preference-stats ${compact ? 'compact' : ''}`}>
        <div className="loading">
          <div className="loading-spinner"></div>
          <p>통계 데이터를 불러오는 중...</p>
        </div>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className={`preference-stats ${compact ? 'compact' : ''}`}>
        <div className="error">
          <p>{error || '통계 데이터를 사용할 수 없습니다.'}</p>
          <button onClick={loadStats} className="retry-button">
            다시 시도
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`preference-stats ${compact ? 'compact' : ''}`}>
      {showTitle && (
        <div className="stats-header">
          <h3>🎯 취향 통계</h3>
          <p className="total-users">전체 사용자 {stats.total_users.toLocaleString()}명 기준</p>
        </div>
      )}

      <div className="stats-content">
        {/* 아티스트 통계 */}
        {stats.user_preferences.artist && stats.statistics.artist && (
          <div className="stat-item">
            <div className="stat-header">
              <div className="stat-icon">🎵</div>
              <div className="stat-info">
                <h4>좋아하는 아티스트</h4>
                <p className="preference-name">{stats.user_preferences.artist}</p>
              </div>
            </div>
            <div className="stat-data">
              <div className="stat-numbers">
                <span className="count">
                  {stats.statistics.artist.user_count.toLocaleString()}명
                </span>
                <span className="percentage">
                  ({formatPercentage(stats.statistics.artist.percentage)})
                </span>
              </div>
              <div className="popularity-indicator">
                <div 
                  className={`popularity-bar ${getPopularityLevel(stats.statistics.artist.percentage).level}`}
                  style={{ 
                    width: `${Math.min(stats.statistics.artist.percentage * 2, 100)}%`,
                    backgroundColor: getPopularityLevel(stats.statistics.artist.percentage).color
                  }}
                ></div>
              </div>
              <p className="popularity-text">
                {getPopularityLevel(stats.statistics.artist.percentage).text} 취향
              </p>
            </div>
          </div>
        )}

        {/* 영화 통계 */}
        {stats.user_preferences.movie && stats.statistics.movie && (
          <div className="stat-item">
            <div className="stat-header">
              <div className="stat-icon">🎬</div>
              <div className="stat-info">
                <h4>좋아하는 영화</h4>
                <p className="preference-name">{stats.user_preferences.movie}</p>
              </div>
            </div>
            <div className="stat-data">
              <div className="stat-numbers">
                <span className="count">
                  {stats.statistics.movie.user_count.toLocaleString()}명
                </span>
                <span className="percentage">
                  ({formatPercentage(stats.statistics.movie.percentage)})
                </span>
              </div>
              <div className="popularity-indicator">
                <div 
                  className={`popularity-bar ${getPopularityLevel(stats.statistics.movie.percentage).level}`}
                  style={{ 
                    width: `${Math.min(stats.statistics.movie.percentage * 2, 100)}%`,
                    backgroundColor: getPopularityLevel(stats.statistics.movie.percentage).color
                  }}
                ></div>
              </div>
              <p className="popularity-text">
                {getPopularityLevel(stats.statistics.movie.percentage).text} 취향
              </p>
            </div>
          </div>
        )}

        {/* 가치관 통계 */}
        {stats.statistics.life_directions.length > 0 && (
          <div className="stat-item life-directions">
            <div className="stat-header">
              <div className="stat-icon">💭</div>
              <div className="stat-info">
                <h4>인생 가치관</h4>
              </div>
            </div>
            <div className="life-directions-list">
              {stats.statistics.life_directions.map((direction) => (
                <div key={direction.id} className="life-direction-item">
                  <div className="direction-info">
                    <span className="direction-title">
                      {direction.life_direction?.title || '알 수 없음'}
                    </span>
                    <div className="direction-stats">
                      <span className="count">
                        {direction.user_count.toLocaleString()}명
                      </span>
                      <span className="percentage">
                        ({formatPercentage(direction.percentage)})
                      </span>
                    </div>
                  </div>
                  <div className="popularity-indicator small">
                    <div 
                      className={`popularity-bar ${getPopularityLevel(direction.percentage).level}`}
                      style={{ 
                        width: `${Math.min(direction.percentage * 2, 100)}%`,
                        backgroundColor: getPopularityLevel(direction.percentage).color
                      }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 유사도 정보 */}
        {stats.similarity_data && stats.similarity_data.similar_users > 0 && (
          <div className="stat-item similarity">
            <div className="stat-header">
              <div className="stat-icon">👥</div>
              <div className="stat-info">
                <h4>비슷한 취향 사용자</h4>
              </div>
            </div>
            <div className="similarity-data">
              <div className="similarity-count">
                <span className="count">{stats.similarity_data.similar_users}명</span>
                <span className="similarity-text">이 당신과 비슷한 취향을 가지고 있어요</span>
              </div>
              {stats.similarity_data.similarity_score > 0 && (
                <div className="similarity-score">
                  <span className="score-label">유사도 점수</span>
                  <span className="score-value">{stats.similarity_data.similarity_score}/100</span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="stats-footer">
        <button onClick={loadStats} className="refresh-button">
          🔄 새로고침
        </button>
        <p className="last-updated">
          실시간 업데이트됨
        </p>
      </div>
    </div>
  );
};

export default PreferenceStats;