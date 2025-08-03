import React, { useState } from 'react';
import './ProfileView.css';
import DeleteAccountModal from './DeleteAccountModal';
import { AuthService } from '../lib/auth';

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

interface ProfileViewProps {
  userInfo: UserInfo;
  lifeDirection?: LifeDirectionOption;
  userId: string;
  onEdit: () => void;
  onBack: () => void;
  onLogout: () => void;
  onAccountDeleted: () => void;
}

const ProfileView: React.FC<ProfileViewProps> = ({ 
  userInfo, 
  lifeDirection, 
  userId,
  onEdit, 
  onBack, 
  onLogout,
  onAccountDeleted
}) => {
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDeleteAccount = async () => {
    setIsDeleting(true);
    try {
      await AuthService.deleteAccount(userId);
      setShowDeleteModal(false);
      onAccountDeleted();
    } catch (error: any) {
      console.error('계정 삭제 실패:', error);
      alert('계정 삭제에 실패했습니다. 다시 시도해주세요.');
    } finally {
      setIsDeleting(false);
    }
  };
  return (
    <div className="profile-view">
      <div className="profile-header">
        <button className="back-btn" onClick={onBack}>← 뒤로</button>
        <h1 className="profile-title">내 프로필</h1>
        <button className="logout-btn" onClick={onLogout}>로그아웃</button>
      </div>

      <div className="profile-container">
        {/* 프로필 정보 섹션 */}
        <div className="profile-section">
          <div className="section-header">
            <h2 className="section-title">기본 정보</h2>
            <button className="edit-btn" onClick={onEdit}>
              수정하기
            </button>
          </div>
          
          <div className="profile-info">
            <div className="info-item">
              <span className="info-label">이름</span>
              <span className="info-value">{userInfo.nickname}</span>
            </div>
            <div className="info-item">
              <span className="info-label">이메일</span>
              <span className="info-value">{userInfo.email}</span>
            </div>
          </div>
        </div>

        {/* 가치관 섹션 */}
        {lifeDirection && (
          <div className="profile-section">
            <h2 className="section-title">나의 가치관</h2>
            <div className="life-direction-card">
              <div className="direction-header">
                <span className="direction-icon">{lifeDirection.icon}</span>
                <span className="direction-category">{lifeDirection.category}</span>
              </div>
              <h3 className="direction-title">{lifeDirection.title}</h3>
              <p className="direction-description">{lifeDirection.description}</p>
            </div>
          </div>
        )}

        {/* 취향 섹션 */}
        <div className="profile-section">
          <h2 className="section-title">나의 취향</h2>
          <div className="preferences-info">
            <div className="preference-item">
              <span className="preference-icon">🎵</span>
              <div className="preference-content">
                <span className="preference-label">좋아하는 아티스트</span>
                <span className="preference-value">{userInfo.favoriteArtist}</span>
              </div>
            </div>
            <div className="preference-item">
              <span className="preference-icon">🎬</span>
              <div className="preference-content">
                <span className="preference-label">좋아하는 영화</span>
                <span className="preference-value">{userInfo.favoriteMovie}</span>
              </div>
            </div>
          </div>
        </div>

        {/* 통계 섹션 */}
        <div className="profile-section">
          <h2 className="section-title">활동 통계</h2>
          <div className="stats-grid">
            <div className="stat-item">
              <span className="stat-number">0</span>
              <span className="stat-label">참여한 모임</span>
            </div>
            <div className="stat-item">
              <span className="stat-number">0</span>
              <span className="stat-label">만든 모임</span>
            </div>
            <div className="stat-item">
              <span className="stat-number">0</span>
              <span className="stat-label">매칭 수</span>
            </div>
          </div>
        </div>

        {/* 계정 관리 섹션 */}
        <div className="profile-section account-section">
          <h2 className="section-title">계정 관리</h2>
          <div className="account-actions">
            <button 
              className="delete-account-btn" 
              onClick={() => setShowDeleteModal(true)}
            >
              🗑️ 회원 탈퇴
            </button>
            <p className="delete-warning">
              탈퇴 시 모든 데이터가 영구 삭제되며 복구할 수 없습니다.
            </p>
          </div>
        </div>
      </div>

      {/* 탈퇴 확인 모달 */}
      <DeleteAccountModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleDeleteAccount}
        isLoading={isDeleting}
      />
    </div>
  );
};

export default ProfileView; 