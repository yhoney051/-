import React, { useState, useEffect } from 'react';
import './PreferenceListView.css';
import { AuthService } from '../lib/auth';
import DevPageIndicator from './DevPageIndicator';

interface PreferenceItem {
  name: string;
  count: number;
}

interface PreferenceStats {
  artists: PreferenceItem[];
  movies: PreferenceItem[];
  totalUsers: number;
}

interface PreferenceListViewProps {
  onBack: () => void;
}

const PreferenceListView: React.FC<PreferenceListViewProps> = ({ onBack }) => {
  const [stats, setStats] = useState<PreferenceStats>({
    artists: [],
    movies: [],
    totalUsers: 0
  });
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'artists' | 'movies'>('artists');

  useEffect(() => {
    const loadStats = async () => {
      setIsLoading(true);
      try {
        const data = await AuthService.getRealUserPreferenceStats(8);
        setStats(data);
      } catch (error) {
        console.error('취향 통계 로드 실패:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadStats();
  }, []);

  const getPercentage = (count: number) => {
    if (stats.totalUsers === 0) return 0;
    return Math.round((count / stats.totalUsers) * 100);
  };

  const renderPreferenceList = (items: PreferenceItem[], icon: string) => {
    if (isLoading) {
      return (
        <div className="loading-state">
          <div className="loading-spinner">📊</div>
          <p>다른 사람들의 취향을 불러오는 중...</p>
        </div>
      );
    }

    if (items.length === 0) {
      return (
        <div className="empty-state">
          <div className="empty-icon">🤔</div>
          <p>아직 이 취향을 선택한 사람이 없어요</p>
        </div>
      );
    }

    return (
      <div className="preference-list">
        {items.map((item, index) => (
          <div key={item.name} className="preference-item">
            <div className="preference-rank">
              {index + 1}
            </div>
            <div className="preference-icon">{icon}</div>
            <div className="preference-info">
              <div className="preference-name">{item.name}</div>
              <div className="preference-stats">
                <span className="preference-count">{item.count}명</span>
                <span className="preference-percentage">({getPercentage(item.count)}%)</span>
              </div>
            </div>
            <div className="preference-bar">
              <div 
                className="preference-fill"
                style={{ width: `${Math.max(getPercentage(item.count), 5)}%` }}
              ></div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="preference-list-view">
      <DevPageIndicator pageNumber="4-1-2" pageName="다른사람들취향" />
      <button className="back-btn" onClick={onBack}>← 뒤로</button>

      <div className="preference-container">
        {/* 헤더 */}
        <div className="preference-header">
          <div className="header-icon">👥</div>
          <h1 className="header-title">다른 사람들은 이런 취향을 가지고 있어요</h1>
          <p className="header-subtitle">
            현재 <strong>{stats.totalUsers}명</strong>의 오르빗 사용자들의 실제 취향 데이터
          </p>
        </div>

        {/* 탭 버튼 */}
        <div className="preference-tabs">
          <button 
            className={`tab-button ${activeTab === 'artists' ? 'active' : ''}`}
            onClick={() => setActiveTab('artists')}
          >
            🎵 아티스트 ({stats.artists.length})
          </button>
          <button 
            className={`tab-button ${activeTab === 'movies' ? 'active' : ''}`}
            onClick={() => setActiveTab('movies')}
          >
            🎬 영화 ({stats.movies.length})
          </button>
        </div>

        {/* 콘텐츠 */}
        <div className="preference-content">
          {activeTab === 'artists' && (
            <div className="tab-content">
              <div className="section-header">
                <h2>🎵 인기 아티스트</h2>
                <p>가장 많이 선택된 아티스트 TOP {stats.artists.length}</p>
              </div>
              {renderPreferenceList(stats.artists, '🎵')}
            </div>
          )}

          {activeTab === 'movies' && (
            <div className="tab-content">
              <div className="section-header">
                <h2>🎬 인기 영화</h2>
                <p>가장 많이 선택된 영화 TOP {stats.movies.length}</p>
              </div>
              {renderPreferenceList(stats.movies, '🎬')}
            </div>
          )}
        </div>

        {/* 하단 안내 */}
        <div className="preference-footer">
          <div className="footer-info">
            <p>💡 이 데이터는 실제 오르빗 사용자들이 선택한 취향을 바탕으로 합니다</p>
            <p>🔄 새로운 사용자가 가입할 때마다 실시간으로 업데이트돼요</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PreferenceListView;