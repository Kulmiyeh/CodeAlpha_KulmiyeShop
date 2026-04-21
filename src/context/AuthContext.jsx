import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { supabase, hasSupabaseConfig } from "../lib/supabase.js";

const AuthContext = createContext(null);

/**
 * Auth is backed by Supabase Auth. A matching row in `public.profiles` is
 * created automatically by a database trigger on sign-up.
 *
 * Shape exposed to the rest of the app:
 *   user             -> { id, name, email, createdAt } | null
 *   isAuthenticated  -> boolean
 *   loading          -> true while the initial session loads
 *   register         -> async ({ name, email, password })
 *   login            -> async ({ email, password })
 *   logout           -> async ()
 *   updateProfile    -> async ({ name, email })
 */
export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(hasSupabaseConfig);

  // Load initial session and subscribe to auth changes.
  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect */
    if (!hasSupabaseConfig) {
      setLoading(false);
      return undefined;
    }
    let unsub = () => {};
    (async () => {
      const { data } = await supabase.auth.getSession();
      setSession(data.session ?? null);
      setLoading(false);
      const { data: listener } = supabase.auth.onAuthStateChange(
        (_event, newSession) => {
          setSession(newSession ?? null);
        }
      );
      unsub = () => listener.subscription.unsubscribe();
    })();
    return () => unsub();
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  // Fetch the profile row whenever the authenticated user changes.
  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect */
    if (!hasSupabaseConfig || !session?.user) {
      setProfile(null);
      return undefined;
    }
    const uid = session.user.id;
    let cancelled = false;
    (async () => {
      const { data } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", uid)
        .maybeSingle();
      if (cancelled) return;
      setProfile(data ?? null);
    })();
    return () => {
      cancelled = true;
    };
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [session?.user?.id, session?.user]);

  const user = useMemo(() => {
    if (!session?.user) return null;
    return {
      id: session.user.id,
      email: profile?.email ?? session.user.email ?? "",
      name:
        profile?.name ??
        session.user.user_metadata?.name ??
        (session.user.email ? session.user.email.split("@")[0] : "there"),
      createdAt: profile?.created_at ?? session.user.created_at,
    };
  }, [session, profile]);

  const value = useMemo(() => {
    const requireConfig = () => {
      if (!hasSupabaseConfig) {
        throw new Error(
          "Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your .env file."
        );
      }
    };

    const register = async ({ name, email, password }) => {
      requireConfig();
      const trimmedEmail = email.trim().toLowerCase();
      const trimmedName = name.trim();
      const { data, error } = await supabase.auth.signUp({
        email: trimmedEmail,
        password,
        options: { data: { name: trimmedName } },
      });
      if (error) throw new Error(error.message);
      if (!data.session) {
        // Email confirmation is enabled on the project.
        throw new Error(
          "Check your email to confirm the account, then sign in. " +
            "(Tip: disable email confirmation in Supabase → Authentication → Providers → Email for instant demo sign-ups.)"
        );
      }
      return {
        id: data.user.id,
        email: data.user.email,
        name: trimmedName,
      };
    };

    const login = async ({ email, password }) => {
      requireConfig();
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      });
      if (error) throw new Error(error.message);
      return {
        id: data.user.id,
        email: data.user.email,
        name: data.user.user_metadata?.name ?? data.user.email.split("@")[0],
      };
    };

    const logout = async () => {
      if (!hasSupabaseConfig) return;
      await supabase.auth.signOut();
    };

    const updateProfile = async (patch) => {
      requireConfig();
      if (!session?.user) return;
      const updates = {};
      if (typeof patch.name === "string") updates.name = patch.name.trim();
      if (typeof patch.email === "string") updates.email = patch.email.trim().toLowerCase();
      if (Object.keys(updates).length === 0) return;
      const { data, error } = await supabase
        .from("profiles")
        .update(updates)
        .eq("id", session.user.id)
        .select()
        .single();
      if (error) throw new Error(error.message);
      setProfile(data);
    };

    return {
      user,
      isAuthenticated: Boolean(user),
      loading,
      register,
      login,
      logout,
      updateProfile,
    };
  }, [user, loading, session]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within <AuthProvider>");
  return ctx;
}
