import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);
const STORAGE_KEY = 'swiftparcel-auth';

function initialAuth() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY));
    return saved?.token && saved?.customer ? saved : { customer: null, token: null, role: null };
  } catch { return { customer: null, token: null, role: null }; }
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(initialAuth);
  const login = ({ customer, token }) => {
    const next = { customer, token, role: customer.role };
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setAuth(next);
  };
  const logout = () => { sessionStorage.removeItem(STORAGE_KEY); setAuth({ customer: null, token: null, role: null }); };
  return <AuthContext.Provider value={{ ...auth, login, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth() { return useContext(AuthContext); }
