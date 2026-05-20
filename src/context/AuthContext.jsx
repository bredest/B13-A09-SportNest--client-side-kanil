import { createContext, useContext } from 'react';
import { useSession } from '../lib/auth';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const { data: session, isPending, error } = useSession();

  const user = session?.user || null;
  const isAdmin = user?.role === 'admin';
  const isLoading = isPending;

  return (
    <AuthContext.Provider value={{ user, session, isAdmin, isLoading, error }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
