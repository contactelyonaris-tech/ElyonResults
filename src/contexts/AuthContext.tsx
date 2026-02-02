import { createContext, useContext, useState, ReactNode, useCallback } from 'react';

type User = {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'teacher' | 'student';
};

type AuthContextType = {
  user: User | null;
  login: (email: string, password: string) => Promise<{ success: boolean; user: User | null }>;
  logout: () => void;
  isAdmin: boolean;
};

// Mock admin user for demonstration
const MOCK_ADMINS = [
  { id: '1', email: 'admin@school.com', name: 'Admin User', role: 'admin' as const, password: 'admin123' },
  { id: '2', email: 'teacher@school.com', name: 'Teacher User', role: 'teacher' as const, password: 'teacher123' },
];

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    // Initialize user from localStorage if available
    const storedUser = localStorage.getItem('user');
    return storedUser ? JSON.parse(storedUser) : null;
  });

  const login = useCallback(async (email: string, password: string) => {
    // In a real app, this would be an API call
    const foundUser = MOCK_ADMINS.find(
      (admin) => admin.email === email && admin.password === password
    );

    if (foundUser) {
      const { password: _, ...userWithoutPassword } = foundUser;
      setUser(userWithoutPassword);
      localStorage.setItem('user', JSON.stringify(userWithoutPassword));
      return { success: true, user: userWithoutPassword };
    }
    return { success: false, user: null };
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem('user');
  }, []);

  const isAdmin = user?.role === 'admin' || user?.role === 'teacher';

  return (
    <AuthContext.Provider value={{ user, login, logout, isAdmin }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
