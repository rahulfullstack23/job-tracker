import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
} from "react";
import {
  authenticate,
  firebaseReady,
  refreshSession,
} from "../services/firebase";

const AuthContext = createContext(null);
const SESSION_KEY = "jobtrack-session";

function readSession() {
  try {
    const session = JSON.parse(sessionStorage.getItem(SESSION_KEY));
    return session?.demo ||
      (firebaseReady && session?.uid && session?.refreshToken)
      ? session
      : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readSession);
  const sessionRef = useRef(user);
  const refreshRef = useRef(null);

  const setSession = useCallback((session) => {
    sessionRef.current = session;
    setUser(session);
    try {
      if (session) sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
      else sessionStorage.removeItem(SESSION_KEY);
    } catch {
      /* The app can still run without browser storage. */
    }
  }, []);

  async function login(email, password, signup = false) {
    const session = await authenticate(email, password, signup);
    setSession(session);
  }

  function startDemo() {
    setSession({ uid: "local-demo", email: "demo@example.com", demo: true });
  }

  function logout() {
    setSession(null);
  }

  // Refresh the Firebase ID token shortly before it expires.
  const getToken = useCallback(async () => {
    const current = sessionRef.current;
    if (!current || current.demo) throw new Error("Please sign in first.");
    if (current.expiresAt > Date.now() + 60000) return current.idToken;

    if (!refreshRef.current) {
      refreshRef.current = refreshSession(current)
        .then((session) => {
          if (sessionRef.current !== current)
            throw new Error("Session changed.");
          setSession(session);
          return session.idToken;
        })
        .finally(() => {
          refreshRef.current = null;
        });
    }
    return refreshRef.current;
  }, [setSession]);

  return (
    <AuthContext.Provider value={{ user, login, logout, startDemo, getToken }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
