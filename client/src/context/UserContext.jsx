// context/UserContext.jsx
// Who is logged in. Keeps the login token and asks the server who the user is.

import { createContext, useContext, useEffect, useState } from 'react';
import { API } from '../utils/helpers';

const USER_TOKEN_KEY = 'booknook-user-token';

const UserContext = createContext(null);

// Keeps who is logged in. On page open it asks the server "who am I?" using the saved token.
export function UserProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem(USER_TOKEN_KEY) || '');

  useEffect(() => {
    if (!token) return;
    fetch(`${API}/api/me`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => setUser(d.user))
      .catch(() => {
        localStorage.removeItem(USER_TOKEN_KEY);
        setToken('');
        setUser(null);
      });
  }, [token]);

  const signIn = (data) => {
    localStorage.setItem(USER_TOKEN_KEY, data.token);
    setToken(data.token);
    setUser(data.user);
  };
  const signOut = () => {
    fetch(`${API}/api/logout`, { method: 'POST', headers: { Authorization: `Bearer ${token}` } }).catch(() => {});
    localStorage.removeItem(USER_TOKEN_KEY);
    setToken('');
    setUser(null);
  };

  // loading = we have a saved token but the server has not said who it is yet.
  const loading = !!token && !user;
  return <UserContext.Provider value={{ user, token, loading, signIn, signOut }}>{children}</UserContext.Provider>;
}

export const useUser = () => useContext(UserContext);
