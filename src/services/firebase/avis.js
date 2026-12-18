
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where,
  onSnapshot,
  serverTimestamp,
} from 'firebase/firestore';

import db from './firestore';

// COLLECTION DES AVIS
const avisCollection = collection(db, 'avisFilms');

// CONVERTIR UN DOCUMENT FIRESTORE EN AVIS
function convertirAvis(document) {
  const donnees = document.data();

  return {
    id: document.id,
    filmId: donnees.filmId,
    userId: donnees.userId,
    userName: donnees.userName,
    note: donnees.note,
    commentaire: donnees.commentaire,
    createdAt: donnees.createdAt?.toDate?.() ?? null,
  };
}

// ECOUTER LES AVIS D'UN FILM EN TEMPS REEL
export function ecouterAvisFilm(filmId, callback, onErreur) {
  const requete = query(
    avisCollection,
    where('filmId', '==', String(filmId))
  );

  return onSnapshot(
    requete,
    (snapshot) => {
      const liste = snapshot.docs.map(convertirAvis);

      liste.sort((a, b) => {
        const dateA = a.createdAt?.getTime() ?? 0;
        const dateB = b.createdAt?.getTime() ?? 0;
        return dateB - dateA;
      });

      callback(liste);
    },
    onErreur
  );
}

// AJOUTER UN AVIS
export async function ajouterAvisFilm({
  filmId,
  userId,
  userName,
  note,
  commentaire,
}) {
  if (!userId) {
    throw new Error('Vous devez être connecté pour publier un avis.');
  }

  if (!filmId || !commentaire?.trim()) {
    throw new Error('Veuillez saisir un commentaire.');
  }

  if (!Number.isFinite(Number(note)) || note < 1 || note > 5) {
    throw new Error('La note doit être comprise entre 1 et 5.');
  }

  const nouvelAvis = {
    filmId: String(filmId),
    userId,
    userName: userName || 'Utilisateur',
    note: Number(note),
    commentaire: commentaire.trim(),
    createdAt: serverTimestamp(),
  };

  const resultat = await addDoc(avisCollection, nouvelAvis);

  return {
    id: resultat.id,
    ...nouvelAvis,
  };
}

// MODIFIER SON AVIS
export async function modifierAvisFilm(avisId, modifications) {
  const avisRef = doc(db, 'avisFilms', avisId);

  const donnees = {
    note: Number(modifications.note),
    commentaire: modifications.commentaire.trim(),
  };

  if (!donnees.commentaire) {
    throw new Error('Le commentaire ne peut pas être vide.');
  }

  if (!Number.isFinite(donnees.note) || donnees.note < 1 || donnees.note > 5) {
    throw new Error('La note doit être comprise entre 1 et 5.');
  }

  await updateDoc(avisRef, donnees);
}

// SUPPRIMER SON AVIS
export async function supprimerAvisFilm(avisId) {
  const avisRef = doc(db, 'avisFilms', avisId);
  await deleteDoc(avisRef);
}
