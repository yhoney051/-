import React, { useState } from 'react';
import './DeleteAccountModal.css';

interface DeleteAccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isLoading: boolean;
}

const DeleteAccountModal: React.FC<DeleteAccountModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  isLoading
}) => {
  const [confirmText, setConfirmText] = useState('');
  const [step, setStep] = useState(1); // 1: 경고, 2: 최종 확인

  const handleNext = () => {
    setStep(2);
  };

  const handleConfirm = () => {
    if (confirmText === '탈퇴하겠습니다') {
      onConfirm();
    }
  };

  const handleClose = () => {
    setStep(1);
    setConfirmText('');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={handleClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        {step === 1 ? (
          // 1단계: 경고 메시지
          <>
            <div className="modal-header">
              <h2 className="modal-title">⚠️ 회원 탈퇴</h2>
              <button className="modal-close" onClick={handleClose}>×</button>
            </div>
            
            <div className="modal-body">
              <div className="warning-section">
                <h3>탈퇴 전 확인해주세요</h3>
                <ul className="warning-list">
                  <li>🗑️ <strong>모든 개인정보가 즉시 삭제</strong>됩니다</li>
                  <li>💬 <strong>참여한 모임 및 채팅 기록</strong>이 모두 사라집니다</li>
                  <li>🔄 <strong>매칭 기록 및 선호도</strong>가 완전히 삭제됩니다</li>
                  <li>🚫 <strong>탈퇴 후 데이터 복구는 불가능</strong>합니다</li>
                  <li>📧 <strong>동일한 이메일로 재가입</strong>할 수 있습니다</li>
                </ul>
              </div>
              
              <div className="alternative-section">
                <h4>💡 탈퇴 대신 이런 방법은 어떠세요?</h4>
                <ul className="alternative-list">
                  <li>🔕 알림 설정 끄기</li>
                  <li>👤 프로필 비공개 설정</li>
                  <li>⏸️ 잠시 앱 사용 중단</li>
                </ul>
              </div>
            </div>
            
            <div className="modal-footer">
              <button className="btn-cancel" onClick={handleClose}>
                취소
              </button>
              <button className="btn-next" onClick={handleNext}>
                그래도 탈퇴하기
              </button>
            </div>
          </>
        ) : (
          // 2단계: 최종 확인
          <>
            <div className="modal-header">
              <h2 className="modal-title">🔐 최종 확인</h2>
              <button className="modal-close" onClick={handleClose}>×</button>
            </div>
            
            <div className="modal-body">
              <div className="final-warning">
                <p><strong>정말로 탈퇴하시겠습니까?</strong></p>
                <p>이 작업은 되돌릴 수 없습니다.</p>
              </div>
              
              <div className="confirmation-input">
                <label htmlFor="confirmText">
                  아래 문구를 정확히 입력해주세요:
                </label>
                <div className="confirm-phrase">탈퇴하겠습니다</div>
                <input
                  id="confirmText"
                  type="text"
                  value={confirmText}
                  onChange={(e) => setConfirmText(e.target.value)}
                  placeholder="위 문구를 입력하세요"
                  className="confirm-input"
                  autoComplete="off"
                />
              </div>
            </div>
            
            <div className="modal-footer">
              <button className="btn-cancel" onClick={() => setStep(1)}>
                이전
              </button>
              <button 
                className="btn-delete" 
                onClick={handleConfirm}
                disabled={confirmText !== '탈퇴하겠습니다' || isLoading}
              >
                {isLoading ? '처리 중...' : '계정 삭제'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default DeleteAccountModal; 