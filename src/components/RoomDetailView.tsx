import React, { useState, useEffect } from 'react';
import './RoomDetailView.css';
import { AuthService } from '../lib/auth';
import { Room as SupabaseRoom, UserProfile } from '../lib/supabase';

interface Member {
  id: string;
  nickname: string;
  favoriteArtist: string;
  favoriteMovie: string;
  joinDate: string;
}

interface HostProfile {
  favorite_artist: string;
  favorite_movie: string;
  name: string;
}

interface RoomDetailViewProps {
  roomId: string;
  currentUserId?: string; // 현재 사용자 ID 추가
  onBack: () => void;
  onJoinRoom: () => void;
}

const RoomDetailView: React.FC<RoomDetailViewProps> = ({ roomId, currentUserId, onBack, onJoinRoom }) => {
  const [room, setRoom] = useState<SupabaseRoom | null>(null);
  const [hostProfile, setHostProfile] = useState<HostProfile | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isParticipant, setIsParticipant] = useState(false);
  const [isHost, setIsHost] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // 디버깅용 로그
  console.log('RoomDetailView 렌더링:', { roomId, currentUserId });

  const loadRoomData = async () => {
    try {
      setIsLoading(true);

      // 방 정보 가져오기
      const roomData = await AuthService.getRoom(roomId);
      if (roomData) {
        setRoom(roomData);
        
        // 현재 사용자가 호스트인지 확인
        setIsHost(currentUserId === roomData.created_by);

        // 호스트 프로필 정보 가져오기
        const hostProfileData = await AuthService.getUserProfile(roomData.created_by);
        if (hostProfileData) {
          setHostProfile({
            favorite_artist: hostProfileData.favorite_artist || '',
            favorite_movie: hostProfileData.favorite_movie || '',
            name: hostProfileData.name || ''
          });
        }

        // 참여자 목록 가져오기
        const participantsData = await AuthService.getRoomParticipants(roomId);
        const membersList = participantsData.map(participant => ({
          id: participant.user_id || '',
          nickname: participant.name || '',
          favoriteArtist: participant.favorite_artist || '',
          favoriteMovie: participant.favorite_movie || '',
          joinDate: participant.created_at || ''
        }));
        setMembers(membersList);

        // 현재 사용자가 참여자인지 확인
        if (currentUserId) {
          const isCurrentUserParticipant = participantsData.some(
            participant => participant.user_id === currentUserId
          );
          setIsParticipant(isCurrentUserParticipant);
        }
      }
    } catch (error) {
      console.error('방 정보 로드 실패:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadRoomData();
  }, [roomId, currentUserId]);

  const handleJoinRoom = async () => {
    if (!currentUserId || !room) return;
    
    setIsProcessing(true);
    try {
      await AuthService.joinRoom(room.id, currentUserId);
      alert('모임에 참여했습니다!');
      // 데이터 새로고침
      await loadRoomData();
    } catch (error: any) {
      console.error('모임 참여 실패:', error);
      alert(error.message || '모임 참여에 실패했습니다.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDeleteRoom = async () => {
    if (!currentUserId || !room || !isHost) return;

    const confirmDelete = window.confirm('정말로 이 모임을 삭제하시겠습니까?\n삭제된 모임은 복구할 수 없습니다.');
    if (!confirmDelete) return;

    setIsDeleting(true);
    try {
      await AuthService.deleteRoom(room.id, currentUserId);
      alert('모임이 삭제되었습니다.');
      onBack(); // 목록으로 돌아가기
    } catch (error: any) {
      console.error('모임 삭제 실패:', error);
      alert(error.message || '모임 삭제에 실패했습니다.');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleLeaveRoom = async () => {
    if (!currentUserId || !room) return;
    
    // eslint-disable-next-line no-restricted-globals
    if (!confirm('정말로 모임 참여를 취소하시겠습니까?')) {
      return;
    }
    
    setIsProcessing(true);
    try {
      await AuthService.leaveRoom(room.id, currentUserId);
      alert('모임 참여가 취소되었습니다.');
      // 데이터 새로고침
      await loadRoomData();
    } catch (error: any) {
      console.error('모임 참여 취소 실패:', error);
      alert(error.message || '모임 참여 취소에 실패했습니다.');
    } finally {
      setIsProcessing(false);
    }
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

  const formatJoinDate = (dateString: string) => {
    const date = new Date(dateString);
    const month = date.getMonth() + 1;
    const day = date.getDate();
    return `${month}.${day}`;
  };

  if (isLoading) {
    return (
      <div className="room-detail-view">
        <div style={{ textAlign: 'center', padding: '2rem' }}>
          모임 정보를 불러오는 중...
        </div>
      </div>
    );
  }

  if (!room) {
    return (
      <div className="room-detail-view">
        <button className="back-btn" onClick={onBack}>← 뒤로</button>
        <div style={{ textAlign: 'center', padding: '2rem' }}>
          모임을 찾을 수 없습니다.
        </div>
      </div>
    );
  }

  return (
    <div className="room-detail-view">
      <button className="back-btn" onClick={onBack}>← 뒤로</button>
      
      <div className="room-header">
        <div className="room-title-section">
          <h2 className="room-title">{room.title}</h2>
          <p className="room-description">{room.description}</p>
          <div className="room-badges">
            <span className="room-region-badge">{room.location}</span>
            <span className="room-date-badge">{formatDate(room.meeting_date)}</span>
            <span className="room-time-badge">{formatTime(room.meeting_date)}</span>
          </div>
        </div>
        
        {hostProfile && (hostProfile.favorite_artist || hostProfile.favorite_movie) && (
          <div className="host-info">
            <h3 className="host-title">호스트 {hostProfile.name}님이 좋아하는</h3>
            <div className="host-favorites">
              {hostProfile.favorite_artist && (
                <span className="host-favorite-item">🎵 {hostProfile.favorite_artist}</span>
              )}
              {hostProfile.favorite_movie && (
                <span className="host-favorite-item">🎬 {hostProfile.favorite_movie}</span>
              )}
            </div>
          </div>
        )}
        
        <div className="action-buttons">
          {!currentUserId ? (
            <button className="join-btn" onClick={onJoinRoom}>
              로그인 후 참여하기
            </button>
          ) : isHost ? (
            <div className="host-buttons">
              <button className="host-btn" disabled>
                호스트 (참여 중)
              </button>
              <button 
                className="delete-btn" 
                onClick={handleDeleteRoom}
                disabled={isDeleting}
              >
                {isDeleting ? '삭제 중...' : '모임 삭제'}
              </button>
            </div>
          ) : isParticipant ? (
            <button 
              className="leave-btn" 
              onClick={handleLeaveRoom}
              disabled={isProcessing}
            >
              {isProcessing ? '처리 중...' : '참여 취소'}
            </button>
          ) : (
            <button 
              className="join-btn" 
              onClick={handleJoinRoom}
              disabled={isProcessing || (room && room.current_members >= room.max_members)}
            >
              {isProcessing ? '처리 중...' : 
               (room && room.current_members >= room.max_members) ? '인원 마감' : '모임 참여하기'}
            </button>
          )}
        </div>
      </div>

      <div className="members-section">
        <h2 className="members-title">참여 멤버 ({room.current_members}/{room.max_members}명)</h2>
        
        {members.length > 0 ? (
          <div className="members-table">
            <div className="table-header">
              <div className="col-nickname">닉네임</div>
              <div className="col-artist">좋아하는 아티스트</div>
              <div className="col-movie">좋아하는 영화</div>
              <div className="col-join">가입일</div>
            </div>
            
            <div className="table-body">
              {members.map((member) => (
                <div key={member.id} className="table-row">
                  <div className="col-nickname">
                    <span className="nickname">{member.nickname}</span>
                  </div>
                  <div className="col-artist">{member.favoriteArtist}</div>
                  <div className="col-movie">{member.favoriteMovie}</div>
                  <div className="col-join">{formatJoinDate(member.joinDate)}</div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '2rem', color: '#666' }}>
            아직 참여한 멤버가 없습니다.
          </div>
        )}
      </div>
    </div>
  );
};

export default RoomDetailView; 