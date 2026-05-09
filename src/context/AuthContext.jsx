import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";

const AuthContext = createContext(null);

const DEMO_TOKEN = "demo-portfolio-token";

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("token"));
  const [role, setRole] = useState(() => localStorage.getItem("role"));
  const [userId, setUserId] = useState(() => localStorage.getItem("userId"));

  const login = useCallback((username, password) => {
    const u = String(username || "").trim();
    const p = String(password || "").trim();
    if (u === "demo" && p === "demo123") {
      localStorage.setItem("token", DEMO_TOKEN);
      localStorage.setItem("role", "admin");
      localStorage.setItem("userId", "demo-user-admin");
      setToken(DEMO_TOKEN);
      setRole("admin");
      setUserId("demo-user-admin");
      return { ok: true };
    }
    return { ok: false, message: "Invalid username or password" };
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("userId");
    setToken(null);
    setRole(null);
    setUserId(null);
  }, []);

  const user = useMemo(() => {
    if (!token || !userId) return null;
    return {
      id: userId,
      username: userId === "demo-user-admin" ? "demo" : "user",
      role: role || "cashier",
    };
  }, [token, userId, role]);

  const value = useMemo(
    () => ({
      token,
      role,
      userId,
      user,
      isAuthenticated: Boolean(token),
      login,
      logout,
    }),
    [token, role, userId, user, login, logout]
  );

  return (
    <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
