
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

// Initialisation de Firebase Authentication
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

// Inscription
export async function inscrireUtilisateur(nom, email, motDePasse) {
  const resultat = await createUserWithEmailAndPassword(
    auth,
    email.trim(),
    motDePasse
  );

  await updateProfile(resultat.user, {
    displayName: nom.trim(),
  });

  return resultat.user;
}

// Connexion
export async function connecterUtilisateur(email, motDePasse) {
  const resultat = await signInWithEmailAndPassword(
    auth,
    email.trim(),
    motDePasse
  );

  return resultat.user;
}

// Déconnexion
export async function deconnecterUtilisateur() {
  await signOut(auth);
}

// Écoute de l'état de connexion
export function ecouterEtatAuth(callback) {
  return onAuthStateChanged(auth, callback);
}

// Récupérer l'utilisateur connecté
export function obtenirUtilisateur() {
  return auth.currentUser;
}

export { auth };
