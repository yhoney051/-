import React, { useState, useEffect } from 'react';
import './ValueOrbitView.css';
import { AuthService } from '../lib/auth';
import { Room } from '../lib/supabase';
import DevPageIndicator from './DevPageIndicator';
import PreferenceStats from './PreferenceStats';

interface ValueOrbitViewProps {
  userAnswers: any;
  orbitCount?: number;
  onOpenRooms: () => void;
  onBack: () => void;
  onShowProfile?: () => void;
  currentUserId?: string;
  onRoomClick?: (roomId: string) => void;
  refreshTrigger?: number;
  onShowWeeklyNotification?: () => void;
}

const ValueOrbitView: React.FC<ValueOrbitViewProps> = ({ 
  userAnswers, 
  orbitCount, 
  onOpenRooms, 
  onBack, 
  onShowProfile,
  currentUserId,
  onRoomClick,
  refreshTrigger,
  onShowWeeklyNotification
}) => {
  const [myRooms, setMyRooms] = useState<Room[]>([]);
  const [isLoadingRooms, setIsLoadingRooms] = useState(false);
  const [showStats, setShowStats] = useState(false);

  // 내가 만든 모임 로드
  useEffect(() => {
    const loadMyRooms = async () => {
      if (!currentUserId) return;
      
      setIsLoadingRooms(true);
      try {
        const rooms = await AuthService.getUserCreatedRooms(currentUserId);
        setMyRooms(rooms);
      } catch (error) {
        console.error('내 모임 로드 실패:', error);
      } finally {
        setIsLoadingRooms(false);
      }
    };

    loadMyRooms();
  }, [currentUserId, refreshTrigger]);

  // 날짜 포맷 함수
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const month = date.getMonth() + 1;
    const day = date.getDate();
    return `${month}월 ${day}일`;
  };

  return (
    <div className="value-orbit-view">
      {/* 상단 인원 수 텍스트 */}
      <div className="orbit-count-text">
        현재 <strong>{orbitCount || 0}명</strong>이 이 궤도를 돌고 있어
      </div>

      {/* 내가 만든 모임 섹션 */}
      {currentUserId && myRooms.length > 0 && (
        <div className="my-rooms-section">
          <div className="my-rooms-header">
            <h3 className="my-rooms-title">🎯 내가 만든 모임</h3>
            <span className="my-rooms-count">{myRooms.length}개</span>
          </div>
          <div className="my-rooms-list">
            {myRooms.slice(0, 2).map((room) => (
              <div 
                key={room.id} 
                className="my-room-card"
                onClick={() => onRoomClick && onRoomClick(room.id)}
              >
                <div className="my-room-info">
                  <div className="my-room-title">{room.title}</div>
                  <div className="my-room-details">
                    <span className="my-room-date">{formatDate(room.meeting_date)}</span>
                    <span className="my-room-members">{room.current_members}/{room.max_members}명</span>
                  </div>
                </div>
                <div className="my-room-status">호스트</div>
              </div>
            ))}
            {myRooms.length > 2 && (
              <div className="more-rooms-indicator">
                +{myRooms.length - 2}개 더 있음
              </div>
            )}
          </div>
        </div>
      )}

      {/* 중앙 행성 + 궤도선 애니메이션 */}
      <div className="orbit-visual">
        <div className="orbit-center-planet">
          <span role="img" aria-label="planet">🪐</span>
        </div>
        <div className="orbit-path orbit-path-1"></div>
        <div className="orbit-path orbit-path-2"></div>
        <div className="orbit-star orbit-star-1">⭐</div>
        <div className="orbit-star orbit-star-2">✨</div>
        <div className="orbit-star orbit-star-3">💫</div>
      </div>

      {/* 사용자 가치관 정보 */}
      {userAnswers?.lifeDirection && (
        <div className="orbit-info">
          <h2>나의 가치관</h2>
          <p className="orbit-direction">{userAnswers.lifeDirection.title}</p>
        </div>
      )}

      {/* 통계 표시 버튼과 패널 - 임시로 항상 표시 */}
      <div className="stats-section">
        <button 
          className={`stats-toggle-button ${showStats ? 'active' : ''}`}
          onClick={() => setShowStats(!showStats)}
        >
          {showStats ? '📊 통계 숨기기' : '📊 내 취향 통계'}
        </button>
        
        {showStats && currentUserId && (
          <div className="stats-panel">
            <PreferenceStats 
              userId={currentUserId} 
              showTitle={false}
              compact={true}
            />
          </div>
        )}

        {showStats && !currentUserId && (
          <div className="stats-panel">
            <div style={{
              padding: '20px', 
              textAlign: 'center', 
              color: 'rgba(255,255,255,0.8)',
              background: 'rgba(255,255,255,0.05)',
              borderRadius: '12px'
            }}>
              📊 통계를 보려면 로그인해주세요
            </div>
          </div>
        )}
      </div>

      {/* 하단 버튼들 */}
      <div className="button-container">
        <button className="back-button" onClick={onBack}>
          ← 뒤로
        </button>
        <div className="main-buttons">
          <button className="rooms-button" onClick={onOpenRooms}>
            모임 보기
          </button>
          {onShowProfile && (
            <button className="profile-button" onClick={onShowProfile}>
              내 프로필
            </button>
          )}
          {onShowWeeklyNotification && (
            <button className="weekly-notification-button" onClick={onShowWeeklyNotification}>
              📅 주간 알림 미리보기
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ValueOrbitView; 