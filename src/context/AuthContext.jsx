import { createContext, useContext, useMemo } from "react";
import { useLocalStorage } from "../hooks/useLocalStorage.js";

const AuthContext = createContext(null);

const USERS_KEY = "shopwave:users";
const SESSION_KEY = "shopwave:session";

// Note: this is a mock auth system for demo purposes only.
// Passwords live in localStorage and are not hashed — do not use in production.
export function AuthProvider({ children }) {
  const [users, setUsers] = useLocalStorage(USERS_KEY, []);
  const [session, setSession] = useLocalStorage(SESSION_KEY, null);

  const value = useMemo(() => {
    const register = ({ name, email, password }) => {
      const normalizedEmail = email.trim().toLowerCase();
      if (!name || !normalizedEmail || !password) {
        throw new Error("All fields are required.");
      }
      if (users.some((u) => u.email === normalizedEmail)) {
        throw new Error("An account with this email already exists.");
      }
      const newUser = {
        id: `u_${Date.now()}`,
        name: name.trim(),
        email: normalizedEmail,
        password,
        createdAt: new Date().toISOString(),
        orders: [],
      };
      setUsers([...users, newUser]);
      setSession({ id: newUser.id, email: newUser.email });
      return newUser;
    };

    const login = ({ email, password }) => {
      const normalizedEmail = email.trim().toLowerCase();
      const match = users.find(
        (u) => u.email === normalizedEmail && u.password === password
      );
      if (!match) throw new Error("Invalid email or password.");
      setSession({ id: match.id, email: match.email });
      return match;
    };

    const logout = () => setSession(null);

    const currentUser = session
      ? users.find((u) => u.id === session.id) || null
      : null;

    const updateProfile = (patch) => {
      if (!currentUser) return;
      setUsers(
        users.map((u) =>
          u.id === currentUser.id ? { ...u, ...patch, id: u.id } : u
        )
      );
    };

    const addOrder = (order) => {
      if (!currentUser) return;
      const orders = [...(currentUser.orders || []), order];
      setUsers(
        users.map((u) => (u.id === currentUser.id ? { ...u, orders } : u))
      );
    };

    return {
      user: currentUser,
      isAuthenticated: Boolean(currentUser),
      register,
      login,
      logout,
      updateProfile,
      addOrder,
    };
  }, [users, session, setUsers, setSession]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within <AuthProvider>");
  return ctx;
}
