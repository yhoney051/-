import React, { useState, useEffect } from 'react';
import './JoinConfirmView.css';
import { AuthService } from '../lib/auth';
import { Room as SupabaseRoom, UserProfile } from '../lib/supabase';

interface UserInfo {
  nickname: string;
  email: string;
  favoriteArtist: string;
  favoriteMovie: string;
}

interface JoinConfirmViewProps {
  onBack: () => void;
  onJoinConfirm: () => void;
  roomId: string;
  userId: string;
  userInfo: UserInfo;
}

interface HostProfile {
  favorite_artist: string;
  favorite_movie: string;
  name: string;
}

const JoinConfirmView: React.FC<JoinConfirmViewProps> = ({ onBack, onJoinConfirm, roomId, userId, userInfo }) => {
  const [isJoining, setIsJoining] = useState(false);
  const [room, setRoom] = useState<SupabaseRoom | null>(null);
  const [hostProfile, setHostProfile] = useState<HostProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadRoomData = async () => {
      try {
        setIsLoading(true);
        
        // 방 정보 가져오기
        const roomData = await AuthService.getRoom(roomId);
        if (roomData) {
          setRoom(roomData);
          
          // 호스트 프로필 정보 가져오기
          const hostProfileData = await AuthService.getUserProfile(roomData.created_by);
          if (hostProfileData) {
            setHostProfile({
              favorite_artist: hostProfileData.favorite_artist || '',
              favorite_movie: hostProfileData.favorite_movie || '',
              name: hostProfileData.name || ''
            });
          }
        }
      } catch (error) {
        console.error('방 정보 로드 실패:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadRoomData();
  }, [roomId]);

  const calculateMatchScore = () => {
    if (!room || !hostProfile) {
      return { score: 20, matches: [] }; // 기본 점수만 반환
    }

    let score = 0;
    let matches = [];

    // 아티스트 매칭 (hostProfile에서 가져오기)
    if (hostProfile?.favorite_artist && userInfo.favoriteArtist === hostProfile.favorite_artist) {
      score += 40;
      matches.push('🎵 같은 아티스트를 좋아해요');
    }

    // 영화 매칭 (hostProfile에서 가져오기)
    if (hostProfile?.favorite_movie && userInfo.favoriteMovie === hostProfile.favorite_movie) {
      score += 40;
      matches.push('🎬 같은 영화를 좋아해요');
    }

    // 기본 호환성 점수
    score += 20;

    return { score: Math.min(score, 100), matches };
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const month = date.getMonth() + 1;
    const day = date.getDate();
    return `${month}월 ${day}일`;
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const hours = date.getHours();
    return `${hours}시`;
  };

  if (isLoading) {
    return (
      <div className="join-confirm-view">
        <div style={{ textAlign: 'center', padding: '2rem' }}>
          모임 정보를 불러오는 중...
        </div>
      </div>
    );
  }

  if (!room) {
    return (
      <div className="join-confirm-view">
        <button className="back-btn" onClick={onBack}>← 뒤로</button>
        <div style={{ textAlign: 'center', padding: '2rem' }}>
          모임을 찾을 수 없습니다.
        </div>
      </div>
    );
  }

  const { score, matches } = calculateMatchScore();
  const isRoomFull = room.current_members >= room.max_members;

  const handleJoinClick = async () => {
    setIsJoining(true);
    
    try {
      await AuthService.joinRoom(roomId, userId);
      alert('모임 참여가 완료되었습니다!');
      onJoinConfirm();
    } catch (error: any) {
      console.error('모임 참여 실패:', error);
      alert(error.message || '모임 참여에 실패했습니다. 다시 시도해주세요.');
    } finally {
      setIsJoining(false);
    }
  };

  return (
    <div className="join-confirm-view">
      <button className="back-btn" onClick={onBack}>← 뒤로</button>
      
      <div className="join-confirm-container">
        <div className="join-header">
          <h1 className="join-title">모임 참여하기</h1>
          <p className="join-subtitle">모임 정보를 확인하고 참여해보세요</p>
        </div>

        {/* 모임 정보 카드 */}
        <div className="room-info-card">
                      <div className="room-badges">
              <span className="room-region-badge">{room.location}</span>
              <span className="room-date-badge">{formatDate(room.meeting_date)}</span>
              <span className="room-time-badge">{formatTime(room.meeting_date)}</span>
              <span className={`room-status-badge ${isRoomFull ? 'full' : 'available'}`}>
                {isRoomFull ? '인원마감' : '참여가능'}
              </span>
            </div>
            
            <h2 className="room-name">{room.title}</h2>
            <p className="room-description">{room.description}</p>
          
          <div className="room-members-info">
            <span className="members-count">
              {room.current_members}/{room.max_members}명 참여중
            </span>
          </div>

          <div className="host-preferences">
            <h4>호스트가 좋아하는</h4>
            <div className="host-favorites">
              <span className="favorite-item">🎵 {hostProfile?.favorite_artist}</span>
              <span className="favorite-item">🎬 {hostProfile?.favorite_movie}</span>
            </div>
          </div>
        </div>

        {/* 매칭도 정보 */}
        <div className="matching-info">
          <div className="matching-header">
            <h3>매칭도</h3>
            <div className="match-score">
              <span className="score-number">{score}%</span>
              <div className="score-bar">
                <div 
                  className="score-fill" 
                  style={{ width: `${score}%` }}
                ></div>
              </div>
            </div>
          </div>
          
          {matches.length > 0 && (
            <div className="match-details">
              <h4>공통점</h4>
              <ul className="match-list">
                {matches.map((match, index) => (
                  <li key={index} className="match-item">{match}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* 내 프로필 요약 */}
        <div className="user-profile-summary">
          <h3>내 프로필</h3>
          <div className="profile-grid">
            <div className="profile-item">
              <span className="profile-label">닉네임</span>
              <span className="profile-value">{userInfo.nickname}</span>
            </div>
            <div className="profile-item">
              <span className="profile-label">좋아하는 아티스트</span>
              <span className="profile-value">{userInfo.favoriteArtist}</span>
            </div>
            <div className="profile-item">
              <span className="profile-label">좋아하는 영화</span>
              <span className="profile-value">{userInfo.favoriteMovie}</span>
            </div>
          </div>
        </div>

        {/* 참여 버튼 */}
        <div className="join-actions">
          {isRoomFull ? (
            <button className="join-btn disabled" disabled>
              인원이 마감되었습니다
            </button>
          ) : (
            <button 
              className={`join-btn ${isJoining ? 'loading' : ''}`}
              onClick={handleJoinClick}
              disabled={isJoining}
            >
              {isJoining ? '참여 중...' : '모임 참여하기'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default JoinConfirmView; 