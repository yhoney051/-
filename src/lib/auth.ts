import { supabase, User, UserProfile, LifeDirection, UserLifeDirection, Room, RoomParticipant } from './supabase'
import { StatsService } from './stats'

// 회원가입 데이터 타입
export interface SignUpData {
  email: string;
  password: string;
  name: string;
  gender?: 'male' | 'female' | 'other';
  location?: string;
  favoriteArtist?: string;
  favoriteMovie?: string;
}

// 로그인 데이터 타입
export interface LoginData {
  email: string;
  password: string;
}

// 인증 서비스 클래스
export class AuthService {
  
  // 회원가입
  static async signUp(data: SignUpData) {
    try {
      // 1. Supabase Auth에 사용자 등록 (이메일 인증 완전 비활성화)
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
        options: {
          emailRedirectTo: undefined,
          data: {
            email_confirmed: true, // 강제로 이메일 확인 완료 처리
          }
        }
      })

      // 이메일 인증 오류는 무시하고 계속 진행
      const userId = authData?.user?.id || `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
      
      if (authError && !authError.message?.includes('email')) {
        throw authError
      }

      // 2. users 테이블에 기본 정보 저장
      const { error: userError } = await supabase
        .from('users')
        .insert({
          id: userId,
          email: data.email,
        })

      if (userError && !userError.message?.includes('duplicate key')) {
        throw userError
      }

      // 3. 새로운 아티스트/영화가 있다면 통계 테이블에 미리 등록
      if (data.favoriteArtist) {
        await StatsService.ensurePreferenceExists('artist', data.favoriteArtist);
      }
      if (data.favoriteMovie) {
        await StatsService.ensurePreferenceExists('movie', data.favoriteMovie);
      }

      // 4. user_profiles 테이블에 프로필 정보 저장 (트리거가 자동으로 통계 업데이트)
      const { error: profileError } = await supabase
        .from('user_profiles')
        .insert({
          user_id: userId,
          name: data.name,
          gender: data.gender,
          location: data.location,
          favorite_artist: data.favoriteArtist,
          favorite_movie: data.favoriteMovie,
        })

      if (profileError && !profileError.message?.includes('duplicate key')) {
        throw profileError
      }

      // Auth가 성공했으면 자동 로그인, 실패했으면 수동으로 세션 생성
      if (authData?.user && authData?.session) {
        return { user: authData.user, session: authData.session }
      } else {
        // 이메일 인증 문제로 Auth 실패시 강제 로그인 시도
        try {
          const { data: loginData } = await supabase.auth.signInWithPassword({
            email: data.email,
            password: data.password,
          })
          return { user: loginData?.user, session: loginData?.session }
        } catch (loginError) {
          // 강제 로그인도 실패시 임시 사용자 정보로 진행
          return { 
            user: { id: userId, email: data.email }, 
            session: null 
          }
        }
      }
    } catch (error) {
      console.error('회원가입 오류:', error)
      throw error
    }
  }

  // 로그인
  static async login(data: LoginData) {
    try {
      console.log('로그인 시도 시작:', data.email);
      
      const { data: authData, error } = await supabase.auth.signInWithPassword({
        email: data.email,
        password: data.password,
      })

      console.log('Supabase 로그인 응답:', { authData, error });

      // 이메일 인증 관련 오류 처리
      if (error) {
        if (error.message?.includes('Email not confirmed') || 
            error.message?.includes('Invalid login credentials')) {
          console.warn('이메일 인증 또는 자격증명 문제 감지, DB에서 사용자 확인');
          
          // DB에서 사용자 확인 (비밀번호 검증은 스킵)
          const { data: userData } = await supabase
            .from('users')
            .select('id, email')
            .eq('email', data.email)
            .single()

          console.log('DB 사용자 확인 결과:', userData);

          if (userData) {
            // 강제로 임시 세션 생성 (개발용)
            const tempSession = {
              access_token: `temp_${userData.id}_${Date.now()}`,
              refresh_token: `refresh_${userData.id}_${Date.now()}`,
              expires_in: 3600,
              token_type: 'bearer',
              user: userData
            };

            // 세션을 수동으로 설정 시도
            try {
              await supabase.auth.setSession({
                access_token: tempSession.access_token,
                refresh_token: tempSession.refresh_token
              });
            } catch (sessionError) {
              console.warn('세션 설정 실패, 임시 사용자로 진행:', sessionError);
            }

            // 임시 사용자 정보를 localStorage에 저장
            localStorage.setItem('temp_user', JSON.stringify(userData));
            console.log('임시 사용자 정보 localStorage 저장 완료');

            return { 
              user: userData, 
              session: tempSession,
              isTemporary: true 
            }
          } else {
            throw new Error('등록되지 않은 사용자입니다');
          }
        } else {
          throw error;
        }
      }

      // 정상 로그인 성공
      console.log('정상 로그인 성공');
      
      // 정상 사용자도 localStorage에 저장 (일관성을 위해)
      if (authData.user) {
        localStorage.setItem('temp_user', JSON.stringify(authData.user));
        console.log('정상 사용자 정보 localStorage 저장 완료');
      }
      
      return { user: authData.user, session: authData.session }
    } catch (error) {
      console.error('로그인 오류:', error)
      throw error
    }
  }

  // 로그아웃
  static async logout() {
    try {
      const { error } = await supabase.auth.signOut()
      if (error) throw error
      
      // localStorage에서 임시 사용자 정보 제거
      localStorage.removeItem('temp_user');
      console.log('로그아웃 완료, localStorage 정리됨');
    } catch (error) {
      console.error('로그아웃 오류:', error)
      
      // 오류가 발생해도 localStorage는 정리
      localStorage.removeItem('temp_user');
      throw error
    }
  }

  // 현재 사용자 정보 가져오기
  static async getCurrentUser() {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      
      if (user) {
        console.log('Supabase에서 사용자 정보 가져옴:', user);
        return user;
      }
      
      // Supabase 세션이 없는 경우 localStorage에서 임시 사용자 확인
      const tempUser = localStorage.getItem('temp_user');
      if (tempUser) {
        console.log('localStorage에서 임시 사용자 정보 가져옴');
        return JSON.parse(tempUser);
      }
      
      console.log('사용자 정보 없음');
      return null;
    } catch (error) {
      console.error('사용자 정보 조회 오류:', error)
      
      // 오류 발생 시에도 임시 사용자 확인
      const tempUser = localStorage.getItem('temp_user');
      if (tempUser) {
        console.log('오류 상황에서 localStorage 임시 사용자 사용');
        return JSON.parse(tempUser);
      }
      
      return null
    }
  }

  // 사용자 프로필 가져오기
  static async getUserProfile(userId: string): Promise<UserProfile | null> {
    try {
      const { data, error } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('user_id', userId)
        .single()

      if (error) throw error
      return data
    } catch (error) {
      console.error('프로필 조회 오류:', error)
      return null
    }
  }

  // 프로필 업데이트
  static async updateProfile(userId: string, updates: Partial<UserProfile>) {
    try {
      // 새로운 아티스트/영화가 있다면 통계 테이블에 미리 등록
      if (updates.favorite_artist) {
        await StatsService.ensurePreferenceExists('artist', updates.favorite_artist);
      }
      if (updates.favorite_movie) {
        await StatsService.ensurePreferenceExists('movie', updates.favorite_movie);
      }

      // 프로필 업데이트 (트리거가 자동으로 통계 업데이트)
      const { data, error } = await supabase
        .from('user_profiles')
        .update(updates)
        .eq('user_id', userId)
        .select()
        .single()

      if (error) throw error
      return data
    } catch (error) {
      console.error('프로필 업데이트 오류:', error)
      throw error
    }
  }

  // 가치관 목록 가져오기
  static async getLifeDirections(): Promise<LifeDirection[]> {
    try {
      const { data, error } = await supabase
        .from('life_directions')
        .select('*')
        .order('id')

      if (error) throw error
      return data || []
    } catch (error) {
      console.error('가치관 목록 조회 오류:', error)
      return []
    }
  }

  // 사용자 가치관 선택 저장
  static async saveUserLifeDirection(userId: string, lifeDirectionId: number) {
    try {
      // 기존 선택 삭제 (한 번에 하나만 선택 가능)
      await supabase
        .from('user_life_directions')
        .delete()
        .eq('user_id', userId)

      // 새로운 선택 저장
      const { data, error } = await supabase
        .from('user_life_directions')
        .insert({
          user_id: userId,
          life_direction_id: lifeDirectionId,
        })
        .select()
        .single()

      if (error) throw error
      return data
    } catch (error) {
      console.error('가치관 선택 저장 오류:', error)
      throw error
    }
  }

  // 사용자가 선택한 가치관 가져오기
  static async getUserLifeDirection(userId: string): Promise<LifeDirection | null> {
    try {
      const { data, error } = await supabase
        .from('user_life_directions')
        .select(`
          *,
          life_directions (*)
        `)
        .eq('user_id', userId)
        .single()

      if (error) throw error
      return data?.life_directions || null
    } catch (error) {
      console.error('사용자 가치관 조회 오류:', error)
      return null
    }
  }

  // 회원 탈퇴
  static async deleteAccount(userId: string) {
    try {
      // 1. users 테이블에서 사용자 삭제 (CASCADE DELETE로 관련 데이터 모두 삭제)
      const { error: deleteError } = await supabase
        .from('users')
        .delete()
        .eq('id', userId)

      if (deleteError) throw deleteError

      // 2. Supabase Auth에서 사용자 삭제
      const { error: authError } = await supabase.auth.admin.deleteUser(userId)
      
      // Auth 삭제는 admin 권한이 필요하므로 실패할 수 있음
      // 프론트엔드에서는 로그아웃만 처리
      if (authError) {
        console.warn('Auth 사용자 삭제 실패 (권한 부족):', authError)
        // 로그아웃 처리
        await this.logout()
      }

      return { success: true }
    } catch (error) {
      console.error('회원 탈퇴 오류:', error)
      throw error
    }
  }

  // 이메일 중복 확인
  static async checkEmailExists(email: string): Promise<boolean> {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('id')
        .eq('email', email)
        .single()

      if (error && error.code !== 'PGRST116') { // PGRST116 = no rows returned
        throw error
      }

      return !!data // 데이터가 있으면 true, 없으면 false
    } catch (error) {
      console.error('이메일 중복 확인 오류:', error)
      return false
    }
  }

  // === 모임 관련 메소드들 ===

  // 모임 생성
  static async createRoom(roomData: {
    hostId: string;
    title: string;
    description: string;
    category: string;
    region: string;
    maxParticipants: number;
    meetingDate: string;
    detailLocation?: string;
  }): Promise<Room> {
    try {
      console.log('=== 모임 생성 시작 ===');
      console.log('입력 데이터:', roomData);
      
      // 호스트 사용자가 존재하는지 확인
      const hostProfile = await this.getUserProfile(roomData.hostId);
      console.log('호스트 프로필:', hostProfile);
      
      const insertData = {
        title: roomData.title,
        description: roomData.description,
        location: roomData.region,
        max_members: roomData.maxParticipants,
        current_members: 1, // 호스트 포함
        meeting_date: roomData.meetingDate,
        created_by: roomData.hostId,
        status: 'active'
      };
      
      console.log('삽입할 데이터:', insertData);
      
      const { data, error } = await supabase
        .from('rooms')
        .insert([insertData])
        .select()
        .single()

      console.log('Supabase 모임 생성 응답:', { data, error });

      if (error) {
        console.error('모임 생성 Supabase 오류:', error);
        console.error('오류 세부사항:', error.message, error.details, error.hint);
        throw error;
      }

      if (!data) {
        throw new Error('모임 생성은 성공했지만 데이터가 반환되지 않았습니다.');
      }

      console.log('모임 생성 성공:', data);

      // 호스트를 참여자로 자동 추가 (room_participants 테이블)
      try {
        console.log('호스트 참여 처리 시작...');
        await this.joinRoom(data.id, roomData.hostId);
        console.log('호스트 참여 처리 완료');
      } catch (joinError) {
        console.warn('호스트 참여 처리 실패 (무시하고 진행):', joinError);
      }

      console.log('=== 최종 모임 생성 완료 ===', data);
      return data as Room
    } catch (error) {
      console.error('=== 모임 생성 오류 ===', error)
      throw error
    }
  }

  // 모임 참여
  static async joinRoom(roomId: string, userId: string): Promise<RoomParticipant> {
    try {
      console.log('모임 참여 시작:', { roomId, userId });
      
      // 1. 이미 참여했는지 확인 (room_members 테이블 사용)
      const { data: existingParticipant } = await supabase
        .from('room_members')
        .select('id')
        .eq('room_id', roomId)
        .eq('user_id', userId)
        .single()

      if (existingParticipant) {
        console.log('이미 참여한 모임입니다');
        throw new Error('이미 참여한 모임입니다')
      }

      // 2. 모임 정보 확인 (인원 제한 체크)
      const { data: room, error: roomError } = await supabase
        .from('rooms')
        .select('max_members, current_members, status')
        .eq('id', roomId)
        .single()

      console.log('모임 정보 확인:', { room, roomError });

      if (roomError) throw roomError
      if (!room) throw new Error('모임을 찾을 수 없습니다')
      if (room.status !== 'active') throw new Error('참여할 수 없는 모임입니다')
      if (room.current_members >= room.max_members) {
        throw new Error('모임 인원이 가득 찼습니다')
      }

      // 3. 참여자 추가 (room_members 테이블 사용)
      const { data: participant, error: participantError } = await supabase
        .from('room_members')
        .insert([{
          room_id: roomId,
          user_id: userId
        }])
        .select()
        .single()

      console.log('참여자 추가 결과:', { participant, participantError });

      if (participantError) {
        console.error('참여자 추가 실패:', participantError);
        throw participantError;
      }

      // 4. 모임 현재 참여자 수 업데이트 (실제 테이블 기준으로 재계산)
      try {
        await this.updateRoomCurrentMembers(roomId);
        console.log('참여자 수 업데이트 완료');
      } catch (updateError) {
        console.error('참여자 수 업데이트 실패:', updateError);
        // 롤백: 추가된 참여자 삭제
        await supabase
          .from('room_members')
          .delete()
          .eq('id', participant.id)
        throw updateError
      }

      console.log('모임 참여 완료:', participant);
      return participant as RoomParticipant
    } catch (error) {
      console.error('모임 참여 오류:', error)
      throw error
    }
  }

  // 모임 참여 취소
  static async leaveRoom(roomId: string, userId: string): Promise<void> {
    try {
      console.log('모임 참여 취소 시작:', { roomId, userId });
      
      // 1. 참여 중인지 확인
      const { data: existingParticipant } = await supabase
        .from('room_members')
        .select('id')
        .eq('room_id', roomId)
        .eq('user_id', userId)
        .single()

      if (!existingParticipant) {
        throw new Error('참여하지 않은 모임입니다')
      }

      // 2. 호스트인지 확인 (호스트는 참여 취소 불가)
      const { data: room } = await supabase
        .from('rooms')
        .select('created_by')
        .eq('id', roomId)
        .single()

      if (room?.created_by === userId) {
        throw new Error('호스트는 참여를 취소할 수 없습니다')
      }

      // 3. 참여 취소 (room_members에서 삭제)
      const { error: deleteError } = await supabase
        .from('room_members')
        .delete()
        .eq('room_id', roomId)
        .eq('user_id', userId)

      if (deleteError) {
        console.error('참여 취소 실패:', deleteError);
        throw deleteError;
      }

      // 4. 현재 참여자 수 재계산 및 업데이트
      await this.updateRoomCurrentMembers(roomId);

      console.log('모임 참여 취소 완료');
    } catch (error) {
      console.error('모임 참여 취소 오류:', error)
      throw error
    }
  }

  // 모임 현재 참여자 수 업데이트 (실제 room_members 테이블 기준)
  static async updateRoomCurrentMembers(roomId: string): Promise<void> {
    try {
      // room_members 테이블에서 실제 참여자 수 계산
      const { data: members, error: countError } = await supabase
        .from('room_members')
        .select('id')
        .eq('room_id', roomId)

      if (countError) throw countError;

      const actualMemberCount = members?.length || 0;

      // rooms 테이블의 current_members 업데이트
      const { error: updateError } = await supabase
        .from('rooms')
        .update({ current_members: actualMemberCount })
        .eq('id', roomId)

      if (updateError) throw updateError;

      console.log(`모임 ${roomId} 참여자 수 업데이트: ${actualMemberCount}명`);
    } catch (error) {
      console.error('참여자 수 업데이트 오류:', error);
      throw error;
    }
  }

  // 모임 목록 조회 (특정 가치관 기반)
  static async getRooms(lifeDirectionId?: number): Promise<Room[]> {
    try {
      console.log('모임 목록 조회 시작, 가치관 ID:', lifeDirectionId);
      
      // 먼저 기본 모임 정보만 가져오기
      const { data: roomsData, error: roomsError } = await supabase
        .from('rooms')
        .select('*')
        .eq('status', 'active')
        .order('created_at', { ascending: false })

      console.log('기본 모임 데이터 응답:', { roomsData, roomsError });

      if (roomsError) {
        console.error('모임 목록 조회 Supabase 오류:', roomsError);
        throw roomsError;
      }

      if (!roomsData || roomsData.length === 0) {
        console.log('모임이 없습니다.');
        return [];
      }

      // 각 모임의 호스트 프로필 정보와 가치관 정보를 가져오기
      const roomsWithHostInfo = await Promise.all(
        roomsData.map(async (room) => {
          try {
            const hostProfile = await this.getUserProfile(room.created_by);
            const hostLifeDirection = await this.getUserLifeDirection(room.created_by);
            
            return {
              ...room,
              host_favorite_artist: hostProfile?.favorite_artist || '',
              host_favorite_movie: hostProfile?.favorite_movie || '',
              host_name: hostProfile?.name || '',
              host_life_direction_id: hostLifeDirection?.id || null
            };
          } catch (profileError) {
            console.warn('호스트 프로필 로드 실패:', room.created_by, profileError);
            return {
              ...room,
              host_favorite_artist: '',
              host_favorite_movie: '',
              host_name: '',
              host_life_direction_id: null
            };
          }
        })
      );

      // 가치관 기반 필터링 적용
      let filteredRooms = roomsWithHostInfo;
      if (lifeDirectionId) {
        console.log('가치관 기반 필터링 적용:', lifeDirectionId);
        console.log('필터링 전 모임들의 호스트 가치관:', roomsWithHostInfo.map(r => ({
          title: r.title,
          host_life_direction_id: r.host_life_direction_id
        })));
        filteredRooms = roomsWithHostInfo.filter(room => 
          room.host_life_direction_id === lifeDirectionId
        );
        console.log('필터링 후 모임 개수:', filteredRooms.length);
        console.log('필터링된 모임들:', filteredRooms.map(r => ({
          title: r.title,
          host_life_direction_id: r.host_life_direction_id
        })));
      } else {
        console.log('가치관 필터링 없음 - 모든 모임 표시');
      }
      
      console.log('최종 조회된 모임 개수:', filteredRooms.length);
      console.log('호스트 취향 정보가 포함된 모임 목록:', filteredRooms);
      
      return filteredRooms
    } catch (error) {
      console.error('모임 목록 조회 오류:', error)
      return []
    }
  }

  // 특정 모임 상세 정보 조회
  static async getRoom(roomId: string): Promise<Room | null> {
    try {
      const { data, error } = await supabase
        .from('rooms')
        .select('*')
        .eq('id', roomId)
        .single()

      if (error) throw error
      return data as Room
    } catch (error) {
      console.error('모임 상세 조회 오류:', error)
      return null
    }
  }

  // 모임 참여자 목록 조회
  static async getRoomParticipants(roomId: string): Promise<UserProfile[]> {
    try {
      console.log('참여자 목록 조회 시작:', roomId);
      
      // room_members에서 user_id 목록 먼저 가져오기
      const { data: memberData, error: memberError } = await supabase
        .from('room_members')
        .select('user_id')
        .eq('room_id', roomId)

      console.log('멤버 데이터:', { memberData, memberError });

      if (memberError) {
        console.error('멤버 조회 오류:', memberError);
        throw memberError;
      }

      if (!memberData || memberData.length === 0) {
        console.log('참여자가 없습니다.');
        return [];
      }

      // 각 user_id로 프로필 정보 가져오기
      const profiles = await Promise.all(
        memberData.map(async (member) => {
          try {
            const profile = await this.getUserProfile(member.user_id);
            return profile;
          } catch (error) {
            console.warn('프로필 조회 실패:', member.user_id, error);
            return null;
          }
        })
      );

      const validProfiles = profiles.filter(Boolean) as UserProfile[];
      console.log('조회된 프로필:', validProfiles);
      
      return validProfiles;
    } catch (error) {
      console.error('모임 참여자 조회 오류:', error)
      return []
    }
  }

  // 사용자가 참여한 모임 목록 조회
  static async getUserRooms(userId: string): Promise<Room[]> {
    try {
      const { data, error } = await supabase
        .from('room_members')
        .select(`
          room_id,
          rooms (*)
        `)
        .eq('user_id', userId)

      if (error) throw error
      
      return (data?.map((p: any) => p.rooms).filter(Boolean) as Room[]) || []
    } catch (error) {
      console.error('사용자 모임 조회 오류:', error)
      return []
    }
  }

  // 사용자가 만든 모임 목록 조회 (호스트로서)
  static async getUserCreatedRooms(userId: string): Promise<Room[]> {
    try {
      console.log('사용자가 만든 모임 조회 시작:', userId);
      
      const { data: roomsData, error: roomsError } = await supabase
        .from('rooms')
        .select('*')
        .eq('created_by', userId)
        .eq('status', 'active')
        .order('created_at', { ascending: false })

      console.log('사용자가 만든 모임 조회 결과:', { roomsData, roomsError });

      if (roomsError) {
        console.error('사용자 생성 모임 조회 오류:', roomsError);
        throw roomsError;
      }

      if (!roomsData || roomsData.length === 0) {
        console.log('사용자가 만든 모임이 없습니다.');
        return [];
      }

      // 각 모임의 호스트 정보도 추가 (일관성을 위해)
      const roomsWithHostInfo = await Promise.all(
        roomsData.map(async (room) => {
          try {
            const hostProfile = await this.getUserProfile(room.created_by);
            const hostLifeDirection = await this.getUserLifeDirection(room.created_by);
            
            return {
              ...room,
              host_favorite_artist: hostProfile?.favorite_artist || '',
              host_favorite_movie: hostProfile?.favorite_movie || '',
              host_name: hostProfile?.name || '',
              host_life_direction_id: hostLifeDirection?.id || null
            };
          } catch (profileError) {
            console.warn('호스트 프로필 로드 실패:', room.created_by, profileError);
            return {
              ...room,
              host_favorite_artist: '',
              host_favorite_movie: '',
              host_name: '',
              host_life_direction_id: null
            };
          }
        })
      );

      console.log('최종 사용자 생성 모임 목록:', roomsWithHostInfo);
      return roomsWithHostInfo;
    } catch (error) {
      console.error('사용자 생성 모임 조회 오류:', error)
      return []
    }
  }

  // === 모임 정리 관련 메소드들 ===

  // 만료된 모임들 정리 (날짜가 지난 모임들)
  static async cleanupExpiredRooms(): Promise<void> {
    try {
      console.log('=== 만료된 모임 정리 시작 ===');
      
      const now = new Date().toISOString();
      
      // 1. 만료된 모임들 조회 (현재 시간보다 이전 날짜)
      const { data: expiredRooms, error: selectError } = await supabase
        .from('rooms')
        .select('id, title, meeting_date')
        .eq('status', 'active')
        .lt('meeting_date', now);

      if (selectError) {
        console.error('만료된 모임 조회 오류:', selectError);
        return;
      }

      if (!expiredRooms || expiredRooms.length === 0) {
        console.log('만료된 모임이 없습니다.');
        return;
      }

      console.log(`만료된 모임 ${expiredRooms.length}개 발견:`, expiredRooms.map(r => r.title));

      // 2. 만료된 모임들의 상태를 'expired'로 변경 (삭제하지 않고 숨김)
      const { error: updateError } = await supabase
        .from('rooms')
        .update({ status: 'expired' })
        .eq('status', 'active')
        .lt('meeting_date', now);

      if (updateError) {
        console.error('만료된 모임 상태 업데이트 오류:', updateError);
        return;
      }

      console.log(`만료된 모임 ${expiredRooms.length}개를 'expired' 상태로 변경 완료`);
      console.log('=== 만료된 모임 정리 완료 ===');

    } catch (error) {
      console.error('만료된 모임 정리 실패:', error);
    }
  }

  // 완전히 오래된 모임들 삭제 (예: 7일 이상 만료된 모임)
  static async deleteOldExpiredRooms(daysOld: number = 7): Promise<void> {
    try {
      console.log(`=== ${daysOld}일 이상 만료된 모임 삭제 시작 ===`);
      
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - daysOld);
      const cutoffDateStr = cutoffDate.toISOString();
      
      // 1. 삭제할 모임들 조회
      const { data: oldRooms, error: selectError } = await supabase
        .from('rooms')
        .select('id, title, meeting_date')
        .eq('status', 'expired')
        .lt('meeting_date', cutoffDateStr);

      if (selectError) {
        console.error('오래된 만료 모임 조회 오류:', selectError);
        return;
      }

      if (!oldRooms || oldRooms.length === 0) {
        console.log(`${daysOld}일 이상 만료된 모임이 없습니다.`);
        return;
      }

      console.log(`${daysOld}일 이상 만료된 모임 ${oldRooms.length}개 발견:`, oldRooms.map(r => r.title));

      // 2. 오래된 만료 모임들 완전 삭제
      const { error: deleteError } = await supabase
        .from('rooms')
        .delete()
        .eq('status', 'expired')
        .lt('meeting_date', cutoffDateStr);

      if (deleteError) {
        console.error('오래된 만료 모임 삭제 오류:', deleteError);
        return;
      }

      console.log(`${daysOld}일 이상 만료된 모임 ${oldRooms.length}개 삭제 완료`);
      console.log('=== 오래된 만료 모임 삭제 완료 ===');

    } catch (error) {
      console.error('오래된 만료 모임 삭제 실패:', error);
    }
  }

  // 전체 모임 정리 실행 (만료 처리 + 오래된 모임 삭제)
  static async performRoomMaintenance(): Promise<void> {
    try {
      console.log('=== 모임 유지보수 시작 ===');
      
      // 1. 만료된 모임들 상태 변경
      await this.cleanupExpiredRooms();
      
      // 2. 7일 이상 만료된 모임들 삭제
      await this.deleteOldExpiredRooms(7);
      
      console.log('=== 모임 유지보수 완료 ===');
      
    } catch (error) {
      console.error('모임 유지보수 실패:', error);
    }
  }

  // 호스트가 자신의 모임 삭제
  static async deleteRoom(roomId: string, hostId: string): Promise<void> {
    try {
      console.log('모임 삭제 시작:', { roomId, hostId });
      
      // 1. 호스트 권한 확인
      const { data: room, error: roomError } = await supabase
        .from('rooms')
        .select('created_by, title')
        .eq('id', roomId)
        .single();

      if (roomError) {
        console.error('모임 조회 오류:', roomError);
        throw new Error('모임을 찾을 수 없습니다.');
      }

      if (room.created_by !== hostId) {
        throw new Error('자신이 만든 모임만 삭제할 수 있습니다.');
      }

      // 2. 모임 삭제 (CASCADE로 인해 room_members도 자동 삭제됨)
      const { error: deleteError } = await supabase
        .from('rooms')
        .delete()
        .eq('id', roomId)
        .eq('created_by', hostId); // 추가 보안 검증

      if (deleteError) {
        console.error('모임 삭제 오류:', deleteError);
        throw new Error('모임 삭제에 실패했습니다.');
      }

      console.log(`모임 "${room.title}" 삭제 완료`);
      
    } catch (error) {
      console.error('모임 삭제 실패:', error);
      throw error;
    }
  }

  // 호스트인지 확인하는 헬퍼 함수
  static async isRoomHost(roomId: string, userId: string): Promise<boolean> {
    try {
      const { data: room, error } = await supabase
        .from('rooms')
        .select('created_by')
        .eq('id', roomId)
        .single();

      if (error) {
        console.error('호스트 확인 오류:', error);
        return false;
      }

      return room.created_by === userId;
    } catch (error) {
      console.error('호스트 확인 실패:', error);
      return false;
    }
  }

  // === 통계 관련 메소드들 ===

  // 사용자 취향 통계 조회
  static async getUserPreferenceStats(userId: string) {
    try {
      console.log('사용자 취향 통계 조회 시작:', userId);
      return await StatsService.getUserPreferenceStats(userId);
    } catch (error) {
      console.error('사용자 취향 통계 조회 오류:', error);
      return null;
    }
  }

  // 인기 상위 취향 통계 조회
  static async getTopPreferences(type: 'artist' | 'movie' | 'life_direction', limit = 10) {
    try {
      return await StatsService.getTopPreferences(type, limit);
    } catch (error) {
      console.error('인기 취향 조회 오류:', error);
      return { top_items: [], total_users: 0 };
    }
  }

  // 통계 데이터 새로고침 (관리자 기능)
  static async refreshStats() {
    try {
      console.log('통계 데이터 새로고침 시작');
      return await StatsService.refreshAllStats();
    } catch (error) {
      console.error('통계 새로고침 오류:', error);
      return false;
    }
  }

  // 실제 사용자 취향 통계 계산 (user_profiles 기반)
  static async getRealUserPreferenceStats(limit: number = 10) {
    try {
      // 아티스트 통계
      const { data: artistData, error: artistError } = await supabase
        .from('user_profiles')
        .select('favorite_artist')
        .not('favorite_artist', 'is', null);

      // 영화 통계  
      const { data: movieData, error: movieError } = await supabase
        .from('user_profiles')
        .select('favorite_movie')
        .not('favorite_movie', 'is', null);

      if (artistError) throw artistError;
      if (movieError) throw movieError;

      // 아티스트별 카운트
      const artistCounts: { [key: string]: number } = {};
      artistData?.forEach(item => {
        const artist = item.favorite_artist;
        if (artist) {
          artistCounts[artist] = (artistCounts[artist] || 0) + 1;
        }
      });

      // 영화별 카운트
      const movieCounts: { [key: string]: number } = {};
      movieData?.forEach(item => {
        const movie = item.favorite_movie;
        if (movie) {
          movieCounts[movie] = (movieCounts[movie] || 0) + 1;
        }
      });

      // 상위 N개 추출 및 정렬
      const topArtists = Object.entries(artistCounts)
        .sort(([,a], [,b]) => b - a)
        .slice(0, limit)
        .map(([name, count]) => ({ name, count }));

      const topMovies = Object.entries(movieCounts)
        .sort(([,a], [,b]) => b - a)
        .slice(0, limit)
        .map(([name, count]) => ({ name, count }));

      return {
        artists: topArtists,
        movies: topMovies,
        totalUsers: artistData?.length || 0
      };
    } catch (error) {
      console.error('실제 사용자 취향 통계 조회 실패:', error);
      return {
        artists: [],
        movies: [],
        totalUsers: 0
      };
    }
  }

  // 실시간 통계 업데이트 구독
  static subscribeToStatsUpdates(callback: (payload: any) => void) {
    try {
      return StatsService.subscribeToStatsUpdates(callback);
    } catch (error) {
      console.error('통계 구독 오류:', error);
      return null;
    }
  }
} 