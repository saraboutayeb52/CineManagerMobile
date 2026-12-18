
import React, {
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react';

import { ecouterEtatAuth } from '../services/firebase/auth';

const AuthContext = createContext(null);

// FOURNIR LES INFORMATIONS DE CONNEXION
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = ecouterEtatAuth((utilisateur) => {
      setUser(utilisateur);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

// RECUPERER LES INFORMATIONS DE CONNEXION
export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      'useAuth doit etre utilise a l interieur de AuthProvider.'
    );
  }

  return context;
}
