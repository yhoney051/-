import React, { useState } from 'react';
import './UserInfoStepView.css';
import DevPageIndicator from './DevPageIndicator';

interface ContactInputViewProps {
  onNext: (contactInfo: { email: string; phone: string }) => void;
  onBack: () => void;
}

const ContactInputView: React.FC<ContactInputViewProps> = ({
  onNext,
  onBack
}) => {
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [agreements, setAgreements] = useState({
    privacy: false,
    marketing: false,
    terms: false
  });
  const [showModal, setShowModal] = useState<'terms' | 'privacy' | 'marketing' | null>(null);

  const handleNext = () => {
    if (!email || !phone) {
      alert('이메일과 전화번호를 모두 입력해주세요.');
      return;
    }

    // 필수 약관 동의 확인
    if (!agreements.privacy || !agreements.terms) {
      alert('필수 약관에 동의해주세요.');
      return;
    }

    // 이메일 형식 검증
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      alert('올바른 이메일 형식을 입력해주세요.');
      return;
    }

    // 전화번호 형식 검증 (010-1234-5678 또는 01012345678)
    const phoneRegex = /^010-?\d{4}-?\d{4}$/;
    if (!phoneRegex.test(phone.replace(/\s/g, ''))) {
      alert('올바른 전화번호 형식을 입력해주세요. (예: 010-1234-5678)');
      return;
    }

    onNext({ email, phone });
  };

  const handleAgreementChange = (type: keyof typeof agreements) => {
    setAgreements(prev => ({
      ...prev,
      [type]: !prev[type]
    }));
  };

  const handleAllAgreement = () => {
    const allChecked = agreements.privacy && agreements.marketing && agreements.terms;
    setAgreements({
      privacy: !allChecked,
      marketing: !allChecked,
      terms: !allChecked
    });
  };

  const showTermsModal = (type: 'terms' | 'privacy' | 'marketing') => {
    setShowModal(type);
  };

  const closeModal = () => {
    setShowModal(null);
  };

  const getModalContent = () => {
    switch (showModal) {
      case 'terms':
        return {
          title: '서비스 이용약관',
          content: `제1조 (목적)
이 약관은 오르빗(이하 "회사")이 제공하는 서비스의 이용조건 및 절차, 회사와 회원 간의 권리, 의무 및 책임사항을 규정함을 목적으로 합니다.

제2조 (정의)
1. "서비스"란 회사가 제공하는 모든 서비스를 의미합니다.
2. "회원"이란 회사의 서비스에 접속하여 이 약관에 따라 회사와 이용계약을 체결하고 회사가 제공하는 서비스를 이용하는 고객을 말합니다.

제3조 (약관의 명시와 설명 및 개정)
1. 회사는 이 약관의 내용과 상호 및 대표자 성명, 영업소 소재지 주소, 전화번호 등을 회원이 쉽게 알 수 있도록 서비스 초기 화면에 게시합니다.
2. 회사는 관련법을 위배하지 않는 범위에서 이 약관을 개정할 수 있습니다.

제4조 (서비스의 제공)
1. 회사는 회원에게 아래와 같은 서비스를 제공합니다.
   - 취향 기반 모임 매칭 서비스
   - 모임 정보 제공 및 알림 서비스
   - 기타 회사가 추가 개발하는 서비스

제5조 (서비스 이용)
1. 서비스 이용은 회사의 업무상 또는 기술상 특별한 지장이 없는 한 연중무휴, 1일 24시간 운영을 원칙으로 합니다.
2. 회사는 컴퓨터 등 정보통신설비의 보수점검, 교체 및 고장, 통신두절 등의 사유가 발생한 경우에는 서비스의 제공을 일시적으로 중단할 수 있습니다.`
        };
      case 'privacy':
        return {
          title: '개인정보 수집 및 이용동의',
          content: `1. 개인정보 수집 목적
- 서비스 제공 및 회원 관리
- 모임 매칭 서비스 제공
- 모임 관련 알림 발송
- 고객지원 및 문의사항 처리

2. 수집하는 개인정보 항목
- 필수항목: 성별, 나이, 지역, 이메일, 전화번호, 취향정보(영화, 음악), 가치관 정보
- 선택항목: 마케팅 수신 동의 시 추가 정보

3. 개인정보 보유 및 이용기간
- 회원탈퇴 시까지 (단, 관련 법령에 따라 일정기간 보관)
- 부정이용 방지를 위한 기록: 1년
- 서비스 이용 기록: 3개월

4. 개인정보 제3자 제공
- 원칙적으로 개인정보를 제3자에게 제공하지 않습니다.
- 법령에 의해 요구되는 경우에만 제공

5. 개인정보 처리 위탁
- 모임 알림 발송을 위한 SMS/이메일 발송 업체
- 서비스 운영을 위한 클라우드 서비스 제공업체

6. 동의를 거부할 권리
- 개인정보 수집에 대한 동의를 거부할 수 있습니다.
- 단, 동의 거부 시 서비스 이용이 제한될 수 있습니다.`
        };
      case 'marketing':
        return {
          title: '마케팅 정보 수신 동의',
          content: `1. 마케팅 정보 수신 목적
- 신규 서비스 및 이벤트 정보 안내
- 맞춤형 모임 추천 서비스
- 프로모션 및 혜택 정보 제공

2. 수신 방법
- 이메일
- SMS
- 앱 푸시 알림

3. 수신 동의 철회
- 언제든지 수신 동의를 철회할 수 있습니다.
- 설정 메뉴 또는 고객센터를 통해 철회 가능

4. 마케팅 정보 발송 빈도
- 주요 이벤트 및 서비스 업데이트 시
- 월 2-3회 내외

5. 선택사항
- 마케팅 정보 수신은 선택사항이며, 동의하지 않아도 서비스 이용에 제한이 없습니다.`
        };
      default:
        return { title: '', content: '' };
    }
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/[^0-9]/g, ''); // 숫자만 허용
    
    // 010으로 시작하지 않으면 010 추가
    if (value.length > 0 && !value.startsWith('010')) {
      value = '010' + value;
    }
    
    // 자동 하이픈 추가
    if (value.length > 3 && value.length <= 7) {
      value = value.slice(0, 3) + '-' + value.slice(3);
    } else if (value.length > 7) {
      value = value.slice(0, 3) + '-' + value.slice(3, 7) + '-' + value.slice(7, 11);
    }
    
    setPhone(value);
  };

  return (
    <div className="user-info-step-view">
      <DevPageIndicator pageNumber="6" />
      <button className="back-btn" onClick={onBack}>← 뒤로</button>
      
      <div className="step-container">
        <div className="step-header">
          <h1 className="step-title">연락처를 알려주세요</h1>
          <p className="step-subtitle">모임 알림을 받을 연락처예요</p>
        </div>

        <div className="contact-inputs">
          <div className="input-group">
            <label className="input-label">📧 이메일</label>
            <input
              type="email"
              className="contact-input"
              placeholder="example@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="input-group">
            <label className="input-label">📱 전화번호</label>
            <input
              type="tel"
              className="contact-input"
              placeholder="010-1234-5678"
              value={phone}
              onChange={handlePhoneChange}
              maxLength={13}
            />
          </div>
        </div>

        <div className="agreements-section">
          <h3 className="agreements-title">약관 동의</h3>
          
          <div className="agreement-all">
            <label className="agreement-label">
              <input
                type="checkbox"
                checked={agreements.privacy && agreements.marketing && agreements.terms}
                onChange={handleAllAgreement}
                className="agreement-checkbox"
              />
              <span className="agreement-text all-agreement">전체 동의</span>
            </label>
          </div>

          <div className="agreements-list">
            <label className="agreement-label">
              <input
                type="checkbox"
                checked={agreements.terms}
                onChange={() => handleAgreementChange('terms')}
                className="agreement-checkbox"
              />
              <span className="agreement-text">
                <span className="required">[필수]</span> 서비스 이용약관 동의
              </span>
              <button className="view-terms-btn" type="button" onClick={() => showTermsModal('terms')}>보기</button>
            </label>

            <label className="agreement-label">
              <input
                type="checkbox"
                checked={agreements.privacy}
                onChange={() => handleAgreementChange('privacy')}
                className="agreement-checkbox"
              />
              <span className="agreement-text">
                <span className="required">[필수]</span> 개인정보 수집 및 이용 동의
              </span>
              <button className="view-terms-btn" type="button" onClick={() => showTermsModal('privacy')}>보기</button>
            </label>

            <label className="agreement-label">
              <input
                type="checkbox"
                checked={agreements.marketing}
                onChange={() => handleAgreementChange('marketing')}
                className="agreement-checkbox"
              />
              <span className="agreement-text">
                <span className="optional">[선택]</span> 마케팅 정보 수신 동의
              </span>
              <button className="view-terms-btn" type="button" onClick={() => showTermsModal('marketing')}>보기</button>
            </label>
          </div>

          <div className="privacy-notice">
            <p className="notice-text">
              📝 수집된 개인정보는 모임 알림 및 서비스 제공 목적으로만 사용되며,<br/>
              관련 법령에 따라 안전하게 보관됩니다.
            </p>
          </div>
        </div>

        {/* 약관 보기 모달 */}
        {showModal && (
          <div className="modal-overlay" onClick={closeModal}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h3 className="modal-title">{getModalContent().title}</h3>
                <button className="modal-close-btn" onClick={closeModal}>✕</button>
              </div>
              <div className="modal-body">
                <pre className="modal-text">{getModalContent().content}</pre>
              </div>
              <div className="modal-footer">
                <button className="modal-confirm-btn" onClick={closeModal}>확인</button>
              </div>
            </div>
          </div>
        )}

        <div className="step-actions">
          <button 
            className="step-continue-btn" 
            onClick={handleNext}
            disabled={!email || !phone || !agreements.privacy || !agreements.terms}
          >
            완료하기
          </button>
        </div>
      </div>
    </div>
  );
};

export default ContactInputView;