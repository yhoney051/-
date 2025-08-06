import React, { useState, useEffect } from 'react';
import './App.css';
import LifeDirectionQuestion from './components/LifeDirectionQuestion';
import ArtistPreferenceView from './components/ArtistPreferenceView';
import MoviePreferenceView from './components/MoviePreferenceView';
import MatchingPreviewView from './components/MatchingPreviewView';
import PreferencesView from './components/PreferencesView';
import ValueOrbitView from './components/ValueOrbitView';
import ValueOrbitRoomsView from './components/ValueOrbitRoomsView';
import RoomDetailView from './components/RoomDetailView';
import SignUpView from './components/SignUpView';
import CreateRoomView from './components/CreateRoomView';
import LoginView from './components/LoginView';
import JoinConfirmView from './components/JoinConfirmView';
import ProfileView from './components/ProfileView';
import EditProfileView from './components/EditProfileView';
import AutoMatchResultView from './components/AutoMatchResultView';
import AutoMatchStep1View from './components/AutoMatchStep1View';
import PreferenceListView from './components/PreferenceListView';
import AutoMatchStep2View from './components/AutoMatchStep2View';
import AutoMatchStep2_5View from './components/AutoMatchStep2_5View';
import AutoMatchStep2_6View from './components/AutoMatchStep2_6View';
import AutoMatchStep3View from './components/AutoMatchStep3View';
import InterestRegistrationView from './components/InterestRegistrationView';
import InterestStep1View from './components/InterestStep1View';
import InterestStep2View from './components/InterestStep2View';
import InterestStep3View from './components/InterestStep3View';
import WeeklyMeetingInfoView from './components/WeeklyMeetingInfoView';
import EasyJoinInfoView from './components/EasyJoinInfoView';
import GenderSelectionView from './components/GenderSelectionView';
import AgeInputView from './components/AgeInputView';
import RegionSelectionView from './components/RegionSelectionView';
import ContactInputView from './components/ContactInputView';
import WeeklyMatchNotification from './components/WeeklyMatchNotification';
import { AuthService } from './lib/auth';
import { supabase } from './lib/supabase';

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

interface UserState {
  lifeDirection: LifeDirectionOption | undefined;
  favoriteArtist?: string;
  favoriteMovie?: string;
  orbitCount?: number;
  selectedRoomId?: string;
  isLoggedIn: boolean;
  userInfo?: UserInfo;
  showWeeklyNotification?: boolean;
  notificationSettings?: {
    enableWeeklyMatch: boolean;
    preferredDay: 'wednesday' | 'friday';
    notificationMethod: 'email' | 'push' | 'both';
    autoParticipate: boolean;
  };
}

type Screen = 'life' | 'artist' | 'movie' | 'matching' | 'preferences' | 'orbit' | 'rooms' | 'roomDetail' | 'signup' | 'createRoom' | 'login' | 'joinConfirm' | 'profile' | 'editProfile' | 'autoMatchResult' | 'autoMatchStep1' | 'weeklyMeetingInfo' | 'autoMatchStep2_5' | 'easyJoinInfo' | 'genderSelection' | 'ageInput' | 'regionSelection' | 'contactInput' | 'autoMatchStep2_6' | 'autoMatchStep3' | 'interestRegistration' | 'interestStep1' | 'interestStep2' | 'interestStep3' | 'preferenceList';

function App() {
  const [screen, setScreen] = useState<Screen>('life');
  const [userState, setUserState] = useState<UserState>({
    lifeDirection: undefined,
    isLoggedIn: false
  });
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [previousScreen, setPreviousScreen] = useState<Screen>('life'); // 이전 화면 추적
  
  // 단계별 화면 상태 관리
  const [autoMatchData, setAutoMatchData] = useState<{
    matchedCount: number;
    favoriteArtist: string;
    favoriteMovie: string;
    lifeDirection?: LifeDirectionOption;
    suggestedLocation: string;
  }>({
    matchedCount: 0,
    favoriteArtist: '',
    favoriteMovie: '',
    suggestedLocation: '신촌'
  });
  
  const [interestSettings, setInterestSettings] = useState<{
    preferredDay?: 'wednesday' | 'friday';
    notificationMethod?: 'email' | 'push' | 'both';
  }>({});

  // 사용자 추가 정보 상태
  const [userAdditionalInfo, setUserAdditionalInfo] = useState<{
    gender?: string;
    age?: number;
    region?: string;
    email?: string;
    phone?: string;
  }>({});

  // 인증 상태 확인
  useEffect(() => {

    const checkAuth = async () => {
      try {
        // 앱 시작시 만료된 모임들 정리
        await AuthService.performRoomMaintenance();
        
        const user = await AuthService.getCurrentUser();
        if (user) {
          const profile = await AuthService.getUserProfile(user.id);
          const lifeDirection = await AuthService.getUserLifeDirection(user.id);
          
          setCurrentUser(user);
          setUserState(prev => ({
            ...prev,
            isLoggedIn: true,
            userInfo: profile ? {
              nickname: profile.name,
              email: user.email || '',
              favoriteArtist: profile.favorite_artist || '',
              favoriteMovie: profile.favorite_movie || ''
            } : undefined,
            lifeDirection: lifeDirection ? {
              id: lifeDirection.id,
              title: lifeDirection.title,
              description: lifeDirection.description,
              category: lifeDirection.category,
              icon: lifeDirection.icon
            } : undefined
          }));
          
          // 로그인된 사용자라면 모임 화면으로 이동
          if (profile && lifeDirection) {
            setScreen('orbit');
          }
        }
        
      } catch (error) {
        console.error('인증 상태 확인 오류:', error);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();

    // Supabase 인증 상태 변화 감지
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_OUT') {
        setCurrentUser(null);
        setUserState({
          lifeDirection: undefined,
          isLoggedIn: false
        });
        setScreen('life');
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  // 가치관 선택 핸들러 - 아티스트 입력 화면으로 이동
  const handleSelectLife = (questionId: string, selectedOption: LifeDirectionOption) => {
    setUserState(prev => ({ 
      ...prev, 
      lifeDirection: selectedOption
    }));
    setScreen('artist');
  };

  // 아티스트 선택 핸들러 - 영화 입력 화면으로 이동
  const handleArtistComplete = (favoriteArtist: string) => {
    setUserState(prev => ({ 
      ...prev, 
      favoriteArtist: favoriteArtist
    }));
    setScreen('movie');
  };

  // 영화 선택 핸들러 - 자동 매칭 1단계로 이동
  const handleMovieComplete = (favoriteMovie: string) => {
    setUserState(prev => ({ 
      ...prev, 
      favoriteMovie: favoriteMovie
    }));
    
    // 자동 발견 데이터 설정
    setAutoMatchData({
      matchedCount: Math.floor(Math.random() * 8) + 3, // 3-10명 사이 랜덤
      favoriteArtist: userState.favoriteArtist || '',
      favoriteMovie: favoriteMovie,
      lifeDirection: userState.lifeDirection,
      suggestedLocation: '신촌'
    });
    
    setScreen('autoMatchStep1');
  };

  // 매칭 프리뷰 완료 핸들러 - 궤도 화면으로 이동
  const handleMatchingComplete = () => {
    setUserState(prev => ({ 
      ...prev, 
      orbitCount: Math.floor(Math.random() * 90) + 10 // 임시 더미 데이터
    }));
    setScreen('orbit');
  };

  // 매칭 프리뷰에서 모임 참여 핸들러
  const handleMatchingJoinRoom = (roomId: string) => {
    setUserState(prev => ({ 
      ...prev, 
      selectedRoomId: roomId
    }));
    
    if (!userState.isLoggedIn) {
      setPreviousScreen('roomDetail'); // 회원가입 후 모임 참여 확인으로 이동
      setScreen('signup');
    } else {
      setScreen('joinConfirm');
    }
  };

  // 취향 입력 완료 핸들러 - 궤도 화면으로 이동
  const handlePreferencesComplete = (preferences: { favoriteArtist: string; favoriteMovie: string }) => {
    setUserState(prev => ({ 
      ...prev, 
      favoriteArtist: preferences.favoriteArtist,
      favoriteMovie: preferences.favoriteMovie,
      orbitCount: Math.floor(Math.random() * 90) + 10 // 임시 더미 데이터
    }));
    setScreen('orbit');
  };

  // 모임 보기 핸들러
  const handleOpenRooms = () => {
    setScreen('rooms');
  };

  // 모임 참여 핸들러 - 로그인 상태에 따라 분기
  const handleJoinRoom = () => {
    if (userState.isLoggedIn) {
      setScreen('joinConfirm'); // 로그인된 사용자는 확인 화면으로
    } else {
      setPreviousScreen(screen); // 이전 화면 저장
      setScreen('login'); // 로그인되지 않은 사용자는 로그인 화면으로
    }
  };

  // 모임 만들기 핸들러
  const handleCreateRoom = () => {
    if (userState.isLoggedIn && currentUser) {
      setPreviousScreen(screen); // 이전 화면 저장
      setScreen('createRoom');
    } else {
      // 로그인되지 않은 경우 로그인 화면으로
      setPreviousScreen(screen); // 이전 화면 저장
      setScreen('login');
    }
  };

  // 모임 생성 완료 핸들러
  const handleCreateComplete = () => {
    setRefreshTrigger(prev => prev + 1); // 모임 리스트 새로고침
    setScreen('rooms'); // 모임 생성 완료 후 모임 리스트로 돌아감
  };

  // 회원가입 완료 핸들러
  const handleSignUpComplete = async (userInfo: UserInfo & { userId?: string }) => {
    try {
      console.log('회원가입 완료 핸들러 시작:', userInfo);
      
      // 현재 사용자 정보 다시 가져오기
      const user = await AuthService.getCurrentUser();
      console.log('회원가입 후 getCurrentUser 결과:', user);
      
      setCurrentUser(user); // currentUser 설정
      
      setUserState(prev => ({ 
        ...prev, 
        isLoggedIn: true,
        userInfo: userInfo,
        favoriteArtist: userInfo.favoriteArtist,
        favoriteMovie: userInfo.favoriteMovie
      }));
      
      console.log('회원가입 후 상태 업데이트 완료, previousScreen:', previousScreen);
      
      // 회원가입 전에 하려던 작업에 따라 화면 이동
      if (previousScreen === 'rooms') {
        // 방만들기를 하려고 했던 경우
        setScreen('createRoom');
      } else if (previousScreen === 'roomDetail') {
        // 모임 참여를 하려고 했던 경우
        setScreen('joinConfirm');
      } else {
        // 일반적인 회원가입의 경우 궤도 화면으로
        setScreen('orbit');
      }
    } catch (error) {
      console.error('회원가입 완료 후 사용자 정보 로드 실패:', error);
      // 에러가 발생해도 기본 처리는 진행
      setUserState(prev => ({ 
        ...prev, 
        isLoggedIn: true,
        userInfo: userInfo,
        favoriteArtist: userInfo.favoriteArtist,
        favoriteMovie: userInfo.favoriteMovie
      }));
      
      // 에러가 발생해도 이전 화면 정보에 따라 이동
      if (previousScreen === 'rooms') {
        setScreen('createRoom');
      } else if (previousScreen === 'roomDetail') {
        setScreen('joinConfirm');
      } else {
        setScreen('orbit');
      }
    }
  };

  // 로그인 완료 핸들러
  const handleLoginComplete = async (userInfo: UserInfo) => {
    try {
      console.log('로그인 완료 핸들러 시작:', userInfo);
      
      // 현재 사용자 정보 다시 가져오기
      const user = await AuthService.getCurrentUser();
      console.log('로그인 후 getCurrentUser 결과:', user);
      
      setCurrentUser(user); // currentUser 설정
      
      setUserState(prev => ({ 
        ...prev, 
        isLoggedIn: true,
        userInfo: userInfo,
        favoriteArtist: userInfo.favoriteArtist,
        favoriteMovie: userInfo.favoriteMovie
      }));
      
      console.log('로그인 후 상태 업데이트 완료, previousScreen:', previousScreen);
      
      // 로그인 전에 하려던 작업에 따라 화면 이동
      if (previousScreen === 'rooms') {
        // 방만들기를 하려고 했던 경우
        setScreen('createRoom');
      } else if (previousScreen === 'roomDetail') {
        // 모임 참여를 하려고 했던 경우
        setScreen('joinConfirm');
      } else {
        // 일반적인 로그인의 경우 궤도 화면으로
        setScreen('orbit');
      }
    } catch (error) {
      console.error('로그인 완료 후 사용자 정보 로드 실패:', error);
      // 에러가 발생해도 기본 로그인 처리는 진행
      setUserState(prev => ({ 
        ...prev, 
        isLoggedIn: true,
        userInfo: userInfo,
        favoriteArtist: userInfo.favoriteArtist,
        favoriteMovie: userInfo.favoriteMovie
      }));
      setScreen('orbit');
    }
  };

  // 모임 참여 확인 완료 핸들러
  const handleJoinConfirmComplete = () => {
    setRefreshTrigger(prev => prev + 1); // 모임 리스트 새로고침
    setScreen('roomDetail'); // 참여 확인 완료 후 방 상세로 돌아감
  };

  // 로그인 화면에서 회원가입으로 이동
  const handleGoToSignUp = () => {
    // 로그인 화면의 이전 화면을 회원가입에서도 유지
    setScreen('signup');
  };

  // 뒤로가기 핸들러
  const handleGoBack = () => {
    if (screen === 'artist') setScreen('life');
    else if (screen === 'movie') setScreen('artist');
    else if (screen === 'matching') setScreen('movie');
    else if (screen === 'autoMatchResult') setScreen('movie');
    else if (screen === 'autoMatchStep1') setScreen('movie');
    else if (screen === 'preferenceList') setScreen('autoMatchStep1');
    else if (screen === 'weeklyMeetingInfo') setScreen('autoMatchStep1');
    else if (screen === 'easyJoinInfo') setScreen('weeklyMeetingInfo');
    else if (screen === 'genderSelection') setScreen('easyJoinInfo');
    else if (screen === 'ageInput') setScreen('genderSelection');
    else if (screen === 'regionSelection') setScreen('ageInput');
    else if (screen === 'contactInput') setScreen('regionSelection');
    else if (screen === 'autoMatchStep3') setScreen('contactInput');
    else if (screen === 'interestRegistration') setScreen('autoMatchResult');
    else if (screen === 'interestStep1') setScreen('autoMatchStep3');
    else if (screen === 'interestStep2') setScreen('interestStep1');
    else if (screen === 'interestStep3') setScreen('interestStep2');
    else if (screen === 'preferences') setScreen('life');
    else if (screen === 'orbit') setScreen('life');
    else if (screen === 'rooms') setScreen('orbit');
    else if (screen === 'roomDetail') setScreen('rooms');
    else if (screen === 'signup') setScreen('login');
    else if (screen === 'login') setScreen(previousScreen); // 이전 화면으로 돌아가기
    else if (screen === 'joinConfirm') setScreen('roomDetail');
    else if (screen === 'createRoom') setScreen(previousScreen); // 이전 화면으로 돌아가기
    else if (screen === 'profile') setScreen('orbit');
    else if (screen === 'editProfile') setScreen('profile');
  };

  // 프로필 관련 핸들러들
  const handleShowProfile = () => {
    setScreen('profile');
  };

  const handleEditProfile = () => {
    setScreen('editProfile');
  };

  const handleProfileSave = (updatedInfo: UserInfo, updatedLifeDirection?: LifeDirectionOption) => {
    // 가치관이 변경되었는지 확인
    const lifeDirectionChanged = userState.lifeDirection?.id !== updatedLifeDirection?.id;
    
    setUserState(prev => ({
      ...prev,
      userInfo: updatedInfo,
      lifeDirection: updatedLifeDirection
    }));
    
    // 가치관이 변경되었다면 모임 리스트 새로고침 트리거
    if (lifeDirectionChanged) {
      console.log('가치관이 변경되어 모임 리스트를 새로고침합니다.');
      setRefreshTrigger(prev => prev + 1);
    }
    
    setScreen('profile');
  };

  const handleLogout = async () => {
    try {
      await AuthService.logout();
      setCurrentUser(null);
      setUserState({
        lifeDirection: undefined,
        isLoggedIn: false
      });
      setScreen('life');
    } catch (error) {
      console.error('로그아웃 오류:', error);
    }
  };

  // 가치관 방 클릭 핸들러 (상세 페이지로 이동)
  const handleValueRoomClick = (roomId: string) => {
    setUserState(prev => ({ ...prev, selectedRoomId: roomId }));
    setScreen('roomDetail');
  };

  // 취향 입력 중 모임 참여 핸들러 (즉시 회원가입)
  const handleJoinRoomFromPreferences = (roomId: string, preferences: { favoriteArtist: string; favoriteMovie: string }) => {
    // 취향 정보를 상태에 저장
    setUserState(prev => ({ 
      ...prev, 
      favoriteArtist: preferences.favoriteArtist,
      favoriteMovie: preferences.favoriteMovie,
      selectedRoomId: roomId
    }));
    
    // 회원가입이 필요하면 회원가입 화면으로
    if (!userState.isLoggedIn) {
      setPreviousScreen('roomDetail'); // 회원가입 후 모임 참여 확인으로 이동
      setScreen('signup');
    } else {
      // 이미 로그인된 상태라면 바로 모임 참여 확인으로
      setScreen('joinConfirm');
    }
  };

  // 자동 발견 단계별 핸들러들
  const handleAutoMatchStep1Next = () => {
    setScreen('weeklyMeetingInfo'); // 정기 모임 정보 페이지로
  };

  const handleWeeklyMeetingInfoNext = () => {
    setScreen('easyJoinInfo'); // 간편 참여로 바로 이동
  };

  const handleEasyJoinInfoNext = () => {
    setScreen('genderSelection'); // 성별 선택 페이지로
  };

  const handleGenderSelectionNext = (gender: string) => {
    setUserAdditionalInfo(prev => ({ ...prev, gender }));
    setScreen('ageInput');
  };

  const handleAgeInputNext = (age: number) => {
    setUserAdditionalInfo(prev => ({ ...prev, age }));
    setScreen('regionSelection');
  };

  const handleRegionSelectionNext = (region: string) => {
    setUserAdditionalInfo(prev => ({ ...prev, region }));
    setScreen('contactInput');
  };

  const handleContactInputNext = (contactInfo: { email: string; phone: string }) => {
    setUserAdditionalInfo(prev => ({ 
      ...prev, 
      email: contactInfo.email, 
      phone: contactInfo.phone 
    }));
    console.log('완성된 사용자 정보:', { ...userAdditionalInfo, ...contactInfo });
    setScreen('autoMatchStep3'); // 다음 단계로
  };

  const handleAutoMatchStep2_5Next = () => {
    setScreen('easyJoinInfo'); // 간편 참여 페이지로
  };

  const handleAutoMatchStep2_6Next = () => {
    setScreen('easyJoinInfo'); // 간편 참여 페이지로
  };

  const handleAutoMatchStep3Continue = () => {
    setScreen('interestStep1');
  };

  // 자동 발견 결과 완료 핸들러 - 관심 등록 1단계로 이동 (기존 화면 사용시)
  const handleAutoMatchComplete = () => {
    setScreen('interestStep1');
  };

  // 관심 등록 단계별 핸들러들
  const handleInterestStep1Interested = () => {
    setScreen('interestStep2');
  };

  const handleInterestStep1Skip = () => {
    setUserState(prev => ({ 
      ...prev, 
      orbitCount: Math.floor(Math.random() * 90) + 10 // 임시 더미 데이터
    }));
    setScreen('orbit');
  };

  const handleInterestStep2Next = (settings: { preferredDay: 'wednesday' | 'friday'; notificationMethod: 'email' | 'push' | 'both' }) => {
    setInterestSettings(settings);
    setScreen('interestStep3');
  };

  const handleInterestStep3Complete = (notificationSettings: any) => {
    setUserState(prev => ({
      ...prev,
      notificationSettings,
      orbitCount: Math.floor(Math.random() * 90) + 10 // 임시 더미 데이터
    }));
    setScreen('orbit');
  };

  // 관심 등록 완료 핸들러 (기존 화면 사용시)
  const handleInterestRegistration = (notificationSettings: any) => {
    setUserState(prev => ({
      ...prev,
      notificationSettings,
      orbitCount: Math.floor(Math.random() * 90) + 10 // 임시 더미 데이터
    }));
    setScreen('orbit');
  };

  // 관심 등록 건너뛰기 핸들러 (기존 화면 사용시)
  const handleSkipInterestRegistration = () => {
    setUserState(prev => ({ 
      ...prev, 
      orbitCount: Math.floor(Math.random() * 90) + 10 // 임시 더미 데이터
    }));
    setScreen('orbit');
  };

  // 주간 알림 표시 핸들러
  const handleShowWeeklyNotification = () => {
    setUserState(prev => ({ ...prev, showWeeklyNotification: true }));
  };

  // 주간 알림 닫기 핸들러
  const handleCloseWeeklyNotification = () => {
    setUserState(prev => ({ ...prev, showWeeklyNotification: false }));
  };

  // 주간 매칭 참여 핸들러
  const handleWeeklyParticipate = () => {
    // 실제로는 서버에 참여 요청을 보내고 방 상세로 이동
    setUserState(prev => ({ ...prev, showWeeklyNotification: false }));
    setScreen('rooms'); // 또는 생성된 방의 상세 페이지로
  };

  // 이번 주 건너뛰기 핸들러
  const handleSkipThisWeek = () => {
    setUserState(prev => ({ ...prev, showWeeklyNotification: false }));
  };

  // 화면 렌더링
  const renderScreen = () => {
    switch (screen) {
      case 'life':
        return <LifeDirectionQuestion onAnswer={handleSelectLife} initialValue={userState.lifeDirection} />;
      case 'artist':
        return <ArtistPreferenceView 
          onComplete={handleArtistComplete}
          onBack={handleGoBack}
          initialArtist={userState.favoriteArtist}
        />;
      case 'movie':
        return <MoviePreferenceView 
          onComplete={handleMovieComplete}
          onBack={handleGoBack}
          initialMovie={userState.favoriteMovie}
        />;
      case 'matching':
        return <MatchingPreviewView 
          favoriteArtist={userState.favoriteArtist || ''}
          favoriteMovie={userState.favoriteMovie || ''}
          lifeDirection={userState.lifeDirection}
          onComplete={handleMatchingComplete}
          onJoinRoom={handleMatchingJoinRoom}
          onBack={handleGoBack}
        />;
      case 'preferences':
        return <PreferencesView 
          onComplete={handlePreferencesComplete}
          onJoinRoom={handleJoinRoomFromPreferences}
          onBack={handleGoBack}
          initialPreferences={userState.favoriteArtist && userState.favoriteMovie ? {
            favoriteArtist: userState.favoriteArtist,
            favoriteMovie: userState.favoriteMovie
          } : undefined}
        />;
      case 'orbit':
        return <ValueOrbitView 
          userAnswers={{ lifeDirection: userState.lifeDirection }}
          orbitCount={userState.orbitCount}
          onOpenRooms={handleOpenRooms}
          onBack={handleGoBack}
          onShowProfile={userState.isLoggedIn ? handleShowProfile : undefined}
          currentUserId={currentUser?.id}
          onRoomClick={handleValueRoomClick}
          refreshTrigger={refreshTrigger}
          onShowWeeklyNotification={handleShowWeeklyNotification}
        />;
      case 'rooms':
        return <ValueOrbitRoomsView onRoomClick={handleValueRoomClick} onBack={handleGoBack} onCreateRoom={handleCreateRoom} lifeDirection={userState.lifeDirection} refreshTrigger={refreshTrigger} />;
      case 'roomDetail':
        console.log('RoomDetailView 렌더링 시 currentUser:', currentUser);
        return <RoomDetailView 
          roomId={userState.selectedRoomId || '1'} 
          currentUserId={currentUser?.id}
          onBack={handleGoBack} 
          onJoinRoom={handleJoinRoom} 
        />;
      case 'login':
        return <LoginView 
          onBack={handleGoBack}
          onLoginComplete={handleLoginComplete}
          onGoToSignUp={handleGoToSignUp}
        />;
      case 'signup':
        return <SignUpView 
          onSignUpComplete={handleSignUpComplete} 
          onBack={handleGoBack}
          onGoToLogin={() => setScreen('login')}
          initialLifeDirection={userState.lifeDirection}
          initialFavoriteArtist={userState.favoriteArtist}
          initialFavoriteMovie={userState.favoriteMovie}
        />;
      case 'joinConfirm':
        return currentUser && userState.userInfo ? (
          <JoinConfirmView 
            onBack={handleGoBack}
            onJoinConfirm={handleJoinConfirmComplete}
            roomId={userState.selectedRoomId || '1'}
            userId={currentUser.id}
            userInfo={userState.userInfo}
          />
        ) : null;
      case 'createRoom':
        return currentUser && userState.isLoggedIn ? (
          <CreateRoomView 
            userId={currentUser.id}
            onBack={handleGoBack} 
            onCreateComplete={handleCreateComplete} 
          />
        ) : (
          <div style={{ 
            display: 'flex', 
            flexDirection: 'column', 
            alignItems: 'center', 
            justifyContent: 'center', 
            height: '100vh',
            color: '#e2e8f0',
            textAlign: 'center'
          }}>
            <h2>로그인이 필요합니다</h2>
            <p>모임을 만들려면 먼저 로그인해주세요.</p>
            <button 
              onClick={() => setScreen('login')}
              style={{
                background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
                color: 'white',
                border: 'none',
                padding: '12px 24px',
                borderRadius: '8px',
                cursor: 'pointer',
                marginTop: '1rem'
              }}
            >
              로그인하기
            </button>
          </div>
        );
      case 'profile':
        return userState.userInfo && currentUser ? (
          <ProfileView 
            userInfo={userState.userInfo}
            lifeDirection={userState.lifeDirection}
            userId={currentUser.id}
            onEdit={handleEditProfile}
            onBack={handleGoBack}
            onLogout={handleLogout}
            onAccountDeleted={handleLogout} // 탈퇴 후 로그아웃과 동일한 처리
          />
        ) : null;
      case 'editProfile':
        return userState.userInfo && currentUser ? (
          <EditProfileView 
            userInfo={userState.userInfo}
            lifeDirection={userState.lifeDirection}
            userId={currentUser.id}
            onSave={handleProfileSave}
            onCancel={handleGoBack}
          />
        ) : null;
      case 'autoMatchResult':
        return <AutoMatchResultView
          favoriteArtist={userState.favoriteArtist || ''}
          favoriteMovie={userState.favoriteMovie || ''}
          lifeDirection={userState.lifeDirection}
          matchedCount={Math.floor(Math.random() * 8) + 3} // 3-10명 사이 랜덤
          suggestedLocation="신촌"
          onContinue={handleAutoMatchComplete}
          onBack={handleGoBack}
        />;
      case 'autoMatchStep1':
        return <AutoMatchStep1View
          matchedCount={autoMatchData.matchedCount}
          favoriteArtist={autoMatchData.favoriteArtist}
          favoriteMovie={autoMatchData.favoriteMovie}
          lifeDirection={autoMatchData.lifeDirection}
          onNext={handleAutoMatchStep1Next}
          onBack={handleGoBack}
          onShowPreferenceList={() => setScreen('preferenceList')}
        />;
      case 'weeklyMeetingInfo':
        return <WeeklyMeetingInfoView
          onNext={handleWeeklyMeetingInfoNext}
          onBack={handleGoBack}
          favoriteMovie={autoMatchData.favoriteMovie}
          favoriteArtist={autoMatchData.favoriteArtist}
        />;
      case 'easyJoinInfo':
        return <EasyJoinInfoView
          onNext={handleEasyJoinInfoNext}
          onBack={handleGoBack}
          favoriteMovie={autoMatchData.favoriteMovie}
          favoriteArtist={autoMatchData.favoriteArtist}
        />;
      case 'genderSelection':
        return <GenderSelectionView
          onNext={handleGenderSelectionNext}
          onBack={handleGoBack}
        />;
      case 'ageInput':
        return <AgeInputView
          onNext={handleAgeInputNext}
          onBack={handleGoBack}
        />;
      case 'regionSelection':
        return <RegionSelectionView
          onNext={handleRegionSelectionNext}
          onBack={handleGoBack}
        />;
      case 'contactInput':
        return <ContactInputView
          onNext={handleContactInputNext}
          onBack={handleGoBack}
        />;
      case 'autoMatchStep2_5':
        return <AutoMatchStep2_5View
          favoriteArtist={autoMatchData.favoriteArtist}
          favoriteMovie={autoMatchData.favoriteMovie}
          lifeDirection={autoMatchData.lifeDirection}
          onNext={handleAutoMatchStep2_5Next}
          onBack={handleGoBack}
        />;
      case 'autoMatchStep2_6':
        return <AutoMatchStep2_6View
          favoriteArtist={autoMatchData.favoriteArtist}
          favoriteMovie={autoMatchData.favoriteMovie}
          lifeDirection={autoMatchData.lifeDirection}
          onNext={handleAutoMatchStep2_6Next}
          onBack={handleGoBack}
        />;
      case 'autoMatchStep3':
        return <AutoMatchStep3View
          suggestedLocation={autoMatchData.suggestedLocation}
          onContinue={handleAutoMatchStep3Continue}
          onBack={handleGoBack}
        />;
      case 'interestRegistration':
        return <InterestRegistrationView
          onRegisterInterest={handleInterestRegistration}
          onBack={handleGoBack}
          onSkip={handleSkipInterestRegistration}
        />;
      case 'interestStep1':
        return <InterestStep1View
          onInterested={handleInterestStep1Interested}
          onSkip={handleInterestStep1Skip}
          onBack={handleGoBack}
        />;
      case 'interestStep2':
        return <InterestStep2View
          onNext={handleInterestStep2Next}
          onBack={handleGoBack}
        />;
      case 'interestStep3':
        return <InterestStep3View
          settings={{
            preferredDay: interestSettings.preferredDay || 'wednesday',
            notificationMethod: interestSettings.notificationMethod || 'both'
          }}
          onComplete={handleInterestStep3Complete}
          onBack={handleGoBack}
        />;
      case 'preferenceList':
        return <PreferenceListView
          onBack={handleGoBack}
        />;
      default:
        return null;
    }
  };

  if (loading) {
    return (
      <div className="App">
        <div className="container">
          <div className="loading-screen">
            <div className="loading-spinner"></div>
            <p>로딩 중...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="App">
      <div className="container">
        <header className="header">
          <div className="header-left">
            <h1 className="logo">오르빗</h1>
            <p className="subtitle">나와 딱 맞는 사람을 찾아보세요</p>
          </div>
          <div className="header-right">
            {userState.isLoggedIn && userState.userInfo ? (
              <div className="user-info">
                <span className="welcome-text">안녕하세요, {userState.userInfo.nickname}님</span>
                {screen !== 'profile' && (
                  <button className="profile-btn" onClick={handleShowProfile}>
                    프로필
                  </button>
                )}
                <button className="logout-btn" onClick={handleLogout}>
                  로그아웃
                </button>
              </div>
            ) : (
              <div className="auth-buttons">
                {screen !== 'login' && screen !== 'signup' && (
                  <>
                    <button 
                      className="login-btn-header" 
                      onClick={() => {
                        setPreviousScreen(screen);
                        setScreen('login');
                      }}
                    >
                      로그인
                    </button>
                    <button 
                      className="signup-btn-header" 
                      onClick={() => {
                        setPreviousScreen(screen);
                        setScreen('signup');
                      }}
                    >
                      회원가입
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </header>
        <main className="main-content">
          {renderScreen()}
        </main>
      </div>
      
      {/* 주간 매칭 알림 (오버레이) */}
      {userState.showWeeklyNotification && (
        <WeeklyMatchNotification
          matchedUsers={[
            { name: '김민수', favoriteArtist: '김동률', favoriteMovie: '라라랜드', age: 28 },
            { name: '이지영', favoriteArtist: 'IU', favoriteMovie: '어바웃 타임', age: 26 },
            { name: '박준호', favoriteArtist: '윤종신', favoriteMovie: '인터스텔라', age: 30 },
            { name: '최소영', favoriteArtist: '이적', favoriteMovie: '서울의 봄', age: 27 }
          ]}
          meetingDate="2024-08-02"
          meetingTime="저녁 7시"
          location="신촌"
          userFavoriteArtist={userState.favoriteArtist || '김동률'}
          userFavoriteMovie={userState.favoriteMovie || '라라랜드'}
          onParticipate={handleWeeklyParticipate}
          onSkipThisWeek={handleSkipThisWeek}
          onClose={handleCloseWeeklyNotification}
        />
      )}
    </div>
  );
}

export default App; 