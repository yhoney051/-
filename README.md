# 오르빗 - 매칭 서비스

나와 딱 맞는 사람을 찾는 매칭, 소개팅, 만남 서비스입니다.

## 기능

- 사용자 취향과 가치관 기반 매칭
- 정확한 일치 시 알림 시스템
- 모던하고 직관적인 UI/UX
- 최적화된 성능과 깔끔한 코드 구조

## 시작하기

### 필수 요구사항

- Node.js (버전 14 이상)
- npm 또는 yarn

### 설치 및 실행

1. 의존성 설치:
```bash
npm install
```

2. 개발 서버 실행:
```bash
npm start
```

3. 브라우저에서 [http://localhost:3000](http://localhost:3000) 열기

## 프로젝트 구조

```
src/
├── components/          # React 컴포넌트
│   ├── LifeDirectionQuestion.tsx

│   ├── ContactInput.tsx
│   ├── ProgressBar.tsx
│   └── *.css           # 컴포넌트별 스타일
├── styles/
│   └── common.css      # 공통 스타일
├── App.tsx             # 메인 앱 컴포넌트
├── App.css             # 앱 스타일
├── index.tsx           # 앱 진입점
└── index.css           # 전역 스타일
```

## 최적화 사항

- ✅ 중복 CSS 코드 제거 및 공통 스타일 분리
- ✅ 사용하지 않는 의존성 제거 (web-vitals)
- ✅ TypeScript 타입 정의 개선
- ✅ 컴포넌트 구조 최적화
- ✅ 불필요한 애니메이션 제거

## 기술 스택

- React 18
- TypeScript
- CSS3
- Create React App 