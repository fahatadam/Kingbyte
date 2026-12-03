import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { AppState, Platform, type AppStateStatus } from 'react-native';

import { signIn, signUp } from '@/lib/auth';
import { accountRequest } from '@/lib/account-request';
import { supabase } from '@/lib/supabase';
import type { Tables } from '@/types/database.types';

type Profile = Pick<
  Tables<'profiles'>,
  'id' | 'full_name' | 'email' | 'phone' | 'avatar_url' | 'agent_tier' | 'referral_code' | 'status'
>;

type Account = {
  userId: string;
  profile: Profile | null;
  profileError: boolean;
  roles: string[];
};

interface AuthContextType {
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  profileError: boolean;
  profileLoading: boolean;
  roles: string[];
  loading: boolean;
  refreshProfile: () => Promise<void>;
  signIn: typeof signIn;
  signUp: typeof signUp;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [account, setAccount] = useState<Account | null>(null);
  const [loading, setLoading] = useState(true);
  const profileRequest = useRef<AbortController | null>(null);
  const user = session?.user ?? null;
  const userId = user?.id;

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setLoading(false);
      if (!nextSession) {
        profileRequest.current?.abort();
        setAccount(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (Platform.OS === 'web') return;

    function updateAutoRefresh(state: AppStateStatus) {
      if (state === 'active') {
        void supabase.auth.startAutoRefresh();
      } else {
        void supabase.auth.stopAutoRefresh();
      }
    }

    const subscription = AppState.addEventListener('change', updateAutoRefresh);
    if (AppState.currentState) updateAutoRefresh(AppState.currentState);
    return () => {
      subscription.remove();
      void supabase.auth.stopAutoRefresh();
    };
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!userId) return;

    profileRequest.current?.abort();
    const request = new AbortController();
    profileRequest.current = request;

    await accountRequest(request.signal, async (signal) => {
      const [profile, roles] = await Promise.all([
        supabase.from('profiles')
          .select('id,full_name,email,phone,avatar_url,agent_tier,referral_code,status')
          .eq('id', userId)
          .abortSignal(signal)
          .maybeSingle(),
        supabase.from('user_roles').select('role').eq('user_id', userId).abortSignal(signal),
      ]);
      return {
        userId,
        profile: profile.data ?? null,
        profileError: Boolean(profile.error),
        roles: roles.data?.map(({ role }) => role) ?? [],
      };
    }).then((nextAccount) => {
      if (!request.signal.aborted) {
        setAccount(nextAccount);
      }
    }, () => {
      if (!request.signal.aborted) setAccount({ userId, profile: null, profileError: true, roles: [] });
    });
  }, [userId]);

  useEffect(() => {
    void refreshProfile();
    return () => profileRequest.current?.abort();
  }, [refreshProfile]);

  async function signOut() {
    const { error } = await supabase.auth.signOut({ scope: 'local' });
    if (error) throw error;
  }

  const currentAccount = account?.userId === userId ? account : null;

  return (
    <AuthContext.Provider
      value={{
        session,
        user,
        profile: currentAccount?.profile ?? null,
        profileError: currentAccount?.profileError ?? false,
        profileLoading: Boolean(userId && !currentAccount),
        roles: currentAccount?.roles ?? [],
        loading,
        refreshProfile,
        signIn,
        signUp,
        signOut,
      }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
