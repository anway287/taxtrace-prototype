import { createContext, useContext, useState } from 'react';
import { USERS } from '../data/mock';

const RoleContext = createContext(null);

export function RoleProvider({ children }) {
  const [activeRole, setActiveRole] = useState(null); // null = not logged in

  const login = (roleKey) => setActiveRole(roleKey);
  const logout = () => setActiveRole(null);

  const user = activeRole ? USERS[activeRole] : null;
  const isCPA = user?.role === 'preparer' || user?.role === 'reviewer';
  const isClient = user?.role === 'client';

  return (
    <RoleContext.Provider value={{ activeRole, user, isCPA, isClient, login, logout }}>
      {children}
    </RoleContext.Provider>
  );
}

export const useRole = () => useContext(RoleContext);
