
import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  initializeAuth,
  getAuth,
  getReactNativePersistence,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
} from 'firebase/auth';

import app from './firebaseConfig';

// INITIALISATION DE FIREBASE AUTHENTICATION
let auth;

try {
  auth = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage),
  });
} catch (error) {
  if (error.code === 'auth/already-initialized') {
    auth = getAuth(app);
  } else {
    throw error;
  }
}

// INSCRIPTION
export async function inscrireUtilisateur(nom, email, motDePasse) {
  const resultat = await createUserWithEmailAndPassword(
    auth,
    email.trim().toLowerCase(),
    motDePasse
  );

  await updateProfile(resultat.user, {
    displayName: nom.trim(),
  });

  return resultat.user;
}

// CONNEXION
export async function connecterUtilisateur(email, motDePasse) {
  const resultat = await signInWithEmailAndPassword(
    auth,
    email.trim().toLowerCase(),
    motDePasse
  );

  return resultat.user;
}

// DECONNEXION
export async function deconnecterUtilisateur() {
  await signOut(auth);
}

// ECOUTER L'ETAT DE CONNEXION
export function ecouterEtatAuth(callback) {
  return onAuthStateChanged(auth, callback);
}

// RECUPERER L'UTILISATEUR CONNECTE
export function obtenirUtilisateur() {
  return auth.currentUser;
}

export { auth };
