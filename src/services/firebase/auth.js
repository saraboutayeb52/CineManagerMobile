
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
} from 'firebase/auth';

import auth from './authInstance';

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
