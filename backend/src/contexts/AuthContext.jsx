import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { jwtDecode } from 'jwt-decode';
import toast from 'react-hot-toast';
import { authService } from '../services';
import { MOCK_USER } from '../hooks/mockData';

const AuthContext = createContext(null);

/* ═══════════════════════════════════════════════════
   Helper: vérifier si on est en mode démo (sans auth)
   ═══════════════════════════════════════════════════ */
const isDemoMode = () => {
  const token = localStorage.getItem('agri_token');
  return !token && window.location.pathname.startsWith('/demo');
};

/* Mock admin user for demo mode */
const MOCK_ADMIN_USER = {
  id: 'admin-demo-001',
  prenom: 'Admin',
  nom: 'Démo',
  email: 'admin@agri-intel.sn',
  role: 'admin',
  telephone: '+221 77 000 00 00',
};

export const AuthProvider = ({ children }) => {
  const [user, setUser]       = useState(null);
  const [token, setToken]     = useState(localStorage.getItem('agri_token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Mode démo : utiliser les données mock appropriées
    if (isDemoMode()) {
      // Pour les routes /demo/admin/*, charger l'admin mock
      if (window.location.pathname.startsWith('/demo/admin')) {
        setUser(MOCK_ADMIN_USER);
      } else {
        setUser(MOCK_USER);
      }
      setLoading(false);
      return;
    }

    const stored = localStorage.getItem('agri_token');
    if (stored) {
      try {
        const decoded = jwtDecode(stored);
        if (decoded.exp * 1000 > Date.now()) {
          setUser(decoded);
          setToken(stored);
        } else {
          localStorage.removeItem('agri_token');
        }
      } catch {
        localStorage.removeItem('agri_token');
      }
    }
    setLoading(false);
  }, []);

  const loginProducteur = useCallback(async (credentials) => {
    const res = await authService.loginProducteur(credentials);
    localStorage.setItem('agri_token', res.token);
    setToken(res.token);
    setUser(res.user);
    toast.success(`Bienvenue ${res.user.prenom} !`);
    return res.user;
  }, []);

  const loginAdmin = async (data) => {

    const response = await authService.loginAdmin(data);

    if (response.data.user.role !== "ADMIN") {
        throw new Error("Accès réservé aux administrateurs");
    }

    localStorage.setItem("token", response.data.token);
    localStorage.setItem("user", JSON.stringify(response.data.user));

    return response.data;
};

  const register = useCallback(async (data) => {
    const res = await authService.register(data);
    toast.success('Compte créé ! Vous pouvez vous connecter.');
    return res;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('agri_token');
    setToken(null);
    setUser(null);
    toast.success('Déconnexion réussie');
  }, []);

  return (
    <AuthContext.Provider value={{
      user, token, loading,
      isAuth:       !!user,
      isProducteur: user?.role?.toUpperCase() === 'PRODUCTEUR',
      isAdmin: user?.role?.toUpperCase() === 'ADMIN',
      isConseiller: user?.role === 'conseiller',
      loginProducteur, loginAdmin, register, logout,
    }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
