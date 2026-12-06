'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { Product } from '@/lib/api/products';

interface AuthContextType {
  token: string | null;
  login: (token: string) => void;
  logout: () => void;
  addedProducts: Product[];
  updatedProducts: Record<number, Partial<Product>>;
  deletedIds: Set<number>;
  recordAdd: (product: Product) => void;
  recordUpdate: (id: number, product: Partial<Product>) => void;
  recordDelete: (id: number) => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [isChecking, setIsChecking] = useState(true);

  // Simulated Persistence States
  const [addedProducts, setAddedProducts] = useState<Product[]>([]);
  const [updatedProducts, setUpdatedProducts] = useState<Record<number, Partial<Product>>>({});
  const [deletedIds, setDeletedIds] = useState<Set<number>>(new Set());

  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const savedToken = localStorage.getItem('accessToken');
    setToken(savedToken);
    setIsChecking(false);
  }, []);

  useEffect(() => {
    if (isChecking) return;

    if (!token && pathname !== '/login') {
      router.replace('/login');
    } else if (token && (pathname === '/login' || pathname === '/')) {
      router.replace('/products');
    }
  }, [token, isChecking, pathname, router]);

  const login = (newToken: string) => {
    localStorage.setItem('accessToken', newToken);
    setToken(newToken);
    router.push('/products');
  };

  const logout = () => {
    localStorage.removeItem('accessToken');
    setToken(null);
    router.push('/login');
  };

  const recordAdd = (product: Product) => {
    setAddedProducts((prev) => [{ ...product, id: Date.now() }, ...prev]);
  };

  const recordUpdate = (id: number, product: Partial<Product>) => {
    setUpdatedProducts((prev) => ({ ...prev, [id]: { ...prev[id], ...product } }));
  };

  const recordDelete = (id: number) => {
    setDeletedIds((prev) => new Set(prev).add(id));
  };

  if (isChecking) {
    return (
      <div suppressHydrationWarning className="min-h-screen flex items-center justify-center">
        Checking session...
      </div>
    );
  }

  return (
    <AuthContext.Provider
      value={{
        token,
        login,
        logout,
        addedProducts,
        updatedProducts,
        deletedIds,
        recordAdd,
        recordUpdate,
        recordDelete,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
};
