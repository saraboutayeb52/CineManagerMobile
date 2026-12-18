
import React, { useEffect, useState } from 'react';

import {
  View,
  Text,
  Image,
  ScrollView,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  Alert,
} from 'react-native';

import {
  getDetailsFilm,
  getUrlAffiche,
} from '../services/api/tmdb';

import {
  ecouterAvisFilm,
  ajouterAvisFilm,
  modifierAvisFilm,
  supprimerAvisFilm,
} from '../services/firebase/avis';

import { useAuth } from '../context/AuthContext';

// ECRAN DES DETAILS D'UN FILM
export default function DetailFilmScreen({ route, navigation }) {
  const filmId = route.params?.filmId;

  const { user } = useAuth();

  const [film, setFilm] = useState(null);
  const [avis, setAvis] = useState([]);

  const [note, setNote] = useState(5);
  const [commentaire, setCommentaire] = useState('');

  const [chargement, setChargement] = useState(true);
  const [chargementAvis, setChargementAvis] = useState(true);
  const [publication, setPublication] = useState(false);
  const [erreur, setErreur] = useState('');

  // CHARGER LES DETAILS DU FILM
  useEffect(() => {
    let actif = true;

    async function chargerDetails() {
      try {
        setChargement(true);
        setErreur('');

        const resultat = await getDetailsFilm(filmId);

        if (actif) {
          setFilm(resultat);
        }
      } catch (error) {
        if (actif) {
          setErreur(error.message || 'Impossible de charger le film.');
        }
      } finally {
        if (actif) {
          setChargement(false);
        }
      }
    }

    if (filmId) {
      chargerDetails();
    } else {
      setErreur('Identifiant du film introuvable.');
      setChargement(false);
    }

    return () => {
      actif = false;
    };
  }, [filmId]);

  // ECOUTER LES AVIS EN TEMPS REEL
  useEffect(() => {
    if (!filmId) {
      setChargementAvis(false);
      return undefined;
    }

    setChargementAvis(true);

    const unsubscribe = ecouterAvisFilm(
      filmId,
      (liste) => {
        setAvis(liste);
        setChargementAvis(false);
      },
      (error) => {
        console.log('Erreur avis Firestore :', error.message);
        setChargementAvis(false);
        Alert.alert(
          'Erreur',
          'Impossible de rÃ©cupÃ©rer les avis.'
        );
      }
    );

    return unsubscribe;
  }, [filmId]);

  // RECUPERER L'AVIS DE L'UTILISATEUR CONNECTE
  const monAvis = avis.find(
    (item) => item.userId === user?.uid
  );

  // REMPLIR LE FORMULAIRE POUR MODIFIER SON AVIS
  function preparerModification() {
    if (!monAvis) {
      return;
    }

    setNote(monAvis.note);
    setCommentaire(monAvis.commentaire);
  }

  // PUBLIER OU MODIFIER UN AVIS
  async function publierAvis() {
    if (!user) {
      Alert.alert(
        'Connexion nÃ©cessaire',
        'Connectez-vous pour publier un avis.'
      );
      return;
    }

    if (!commentaire.trim()) {
      Alert.alert(
        'Commentaire obligatoire',
        'Veuillez Ã©crire votre commentaire.'
      );
      return;
    }

    try {
      setPublication(true);

      if (monAvis) {
        await modifierAvisFilm(monAvis.id, {
          note,
          commentaire,
        });

        Alert.alert('SuccÃ¨s', 'Votre avis a Ã©tÃ© modifiÃ©.');
      } else {
        await ajouterAvisFilm({
          filmId,
          userId: user.uid,
          userName: user.displayName || user.email || 'Utilisateur',
          note,
          commentaire,
        });

        Alert.alert('SuccÃ¨s', 'Votre avis a Ã©tÃ© publiÃ©.');
      }

      setCommentaire('');
      setNote(5);
    } catch (error) {
      Alert.alert(
        'Erreur',
        error.message || "Impossible d'enregistrer votre avis."
      );
    } finally {
      setPublication(false);
    }
  }

  // SUPPRIMER SON AVIS
  function confirmerSuppression() {
    if (!monAvis) {
      return;
    }

    Alert.alert(
      'Supprimer mon avis',
      'Voulez-vous vraiment supprimer votre avis ?',
      [
        {
          text: 'Annuler',
          style: 'cancel',
        },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: async () => {
            try {
              await supprimerAvisFilm(monAvis.id);
              setCommentaire('');
              setNote(5);

              Alert.alert(
                'SuccÃ¨s',
                'Votre avis a Ã©tÃ© supprimÃ©.'
              );
            } catch (error) {
              Alert.alert(
                'Erreur',
                'Impossible de supprimer votre avis.'
              );
            }
          },
        },
      ]
    );
  }

  // AFFICHER LES ETOILES
  function afficherEtoiles(valeur) {
    return (
      <Text style={styles.etoiles}>
        {'â˜…'.repeat(Math.round(valeur))}
        {'â˜†'.repeat(5 - Math.round(valeur))}
      </Text>
    );
  }

  // FORMATTER UNE DATE
  function formaterDate(date) {
    if (!date) {
      return 'Date inconnue';
    }

    return date.toLocaleDateString('fr-FR');
  }

  // CHARGEMENT DU FILM
  if (chargement) {
    return (
      <View style={styles.centre}>
        <ActivityIndicator size="large" color="#E50914" />
        <Text style={styles.texteChargement}>
          Chargement des dÃ©tails...
        </Text>
      </View>
    );
  }

  // ERREUR DE CHARGEMENT
  if (erreur || !film) {
    return (
      <View style={styles.centre}>
        <Text style={styles.titreErreur}>
          Film indisponible
        </Text>

        <Text style={styles.texteErreur}>
          {erreur || 'Impossible de rÃ©cupÃ©rer les informations.'}
        </Text>

        <TouchableOpacity
          style={styles.boutonRetour}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.texteBouton}>
            Retour
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  const affiche = getUrlAffiche(film.poster_path, 'w500');

  const genres = film.genres || [];
  const acteurs = film.credits?.cast?.slice(0, 8) || [];

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
    >
      {/* BOUTON RETOUR */}
      <TouchableOpacity
        style={styles.boutonRetourHaut}
        onPress={() => navigation.goBack()}
      >
        <Text style={styles.texteRetour}>
          â€¹ Retour
        </Text>
      </TouchableOpacity>

      {/* AFFICHAGE DU FILM */}
      <View style={styles.enteteFilm}>
        {affiche ? (
          <Image
            source={{ uri: affiche }}
            style={styles.affiche}
            resizeMode="cover"
          />
        ) : (
          <View style={[styles.affiche, styles.afficheVide]}>
            <Text style={styles.texteAfficheVide}>
              Affiche indisponible
            </Text>
          </View>
        )}

        <View style={styles.informationsFilm}>
          <Text style={styles.titreFilm}>
            {film.title}
          </Text>

          {film.original_title !== film.title && (
            <Text style={styles.titreOriginal}>
              {film.original_title}
            </Text>
          )}

          <Text style={styles.noteFilm}>
            â˜… {Number(film.vote_average || 0).toFixed(1)} / 10
          </Text>

          <Text style={styles.information}>
            Sortie : {film.release_date || 'Inconnue'}
          </Text>

          <Text style={styles.information}>
            DurÃ©e : {film.runtime ? `${film.runtime} min` : 'Inconnue'}
          </Text>

          <Text style={styles.information}>
            Langue : {film.original_language?.toUpperCase() || 'N/A'}
          </Text>
        </View>
      </View>

      {/* GENRES */}
      <View style={styles.section}>
        <Text style={styles.titreSection}>
          Genres
        </Text>

        <View style={styles.listeGenres}>
          {genres.map((genre) => (
            <View key={genre.id} style={styles.genre}>
              <Text style={styles.texteGenre}>
                {genre.name}
              </Text>
            </View>
          ))}
        </View>
      </View>

      {/* SYNOPSIS */}
      <View style={styles.section}>
        <Text style={styles.titreSection}>
          Synopsis
        </Text>

        <Text style={styles.synopsis}>
          {film.overview || 'Aucun synopsis disponible.'}
        </Text>
      </View>

      {/* ACTEURS */}
      {acteurs.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.titreSection}>
            Distribution principale
          </Text>

          {acteurs.map((acteur) => (
            <View
              key={acteur.id}
              style={styles.ligneActeur}
            >
              <Text style={styles.nomActeur}>
                {acteur.name}
              </Text>

              <Text style={styles.personnage}>
                {acteur.character || 'RÃ´le inconnu'}
              </Text>
            </View>
          ))}
        </View>
      )}

      {/* SECTION AVIS */}
      <View style={styles.sectionAvis}>
        <Text style={styles.titreSection}>
          Avis des utilisateurs ({avis.length})
        </Text>

        {/* FORMULAIRE */}
        <View style={styles.formulaireAvis}>
          <Text style={styles.titreFormulaire}>
            {monAvis ? 'Modifier mon avis' : 'Donner mon avis'}
          </Text>

          <Text style={styles.label}>
            Votre note
          </Text>

          <View style={styles.choixNotes}>
            {[1, 2, 3, 4, 5].map((valeur) => (
              <TouchableOpacity
                key={valeur}
                onPress={() => setNote(valeur)}
              >
                <Text
                  style={[
                    styles.etoileChoix,
                    valeur <= note && styles.etoileSelectionnee,
                  ]}
                >
                  â˜…
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <TextInput
            style={styles.inputCommentaire}
            value={commentaire}
            onChangeText={setCommentaire}
            placeholder="Ã‰crivez votre avis sur ce film..."
            placeholderTextColor="#888888"
            multiline
            textAlignVertical="top"
            maxLength={1000}
          />

          <Text style={styles.compteur}>
            {commentaire.length}/1000
          </Text>

          <TouchableOpacity
            style={[
              styles.boutonPublier,
              publication && styles.boutonDesactive,
            ]}
            onPress={publierAvis}
            disabled={publication}
          >
            {publication ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.texteBouton}>
                {monAvis ? 'Enregistrer les modifications' : 'Publier mon avis'}
              </Text>
            )}
          </TouchableOpacity>

          {monAvis && (
            <TouchableOpacity
              style={styles.boutonSupprimer}
              onPress={confirmerSuppression}
            >
              <Text style={styles.texteSupprimer}>
                Supprimer mon avis
              </Text>
            </TouchableOpacity>
          )}

          {!user && (
            <Text style={styles.messageConnexion}>
              Connectez-vous pour publier un avis.
            </Text>
          )}
        </View>

        {/* LISTE DES AVIS */}
        {chargementAvis ? (
          <ActivityIndicator
            color="#E50914"
            size="large"
            style={styles.chargementAvis}
          />
        ) : avis.length === 0 ? (
          <Text style={styles.aucunAvis}>
            Aucun avis pour ce film. Soyez le premier Ã  donner votre avis.
          </Text>
        ) : (
          avis.map((item) => (
            <View key={item.id} style={styles.carteAvis}>
              <View style={styles.enteteAvis}>
                <Text style={styles.nomUtilisateur}>
                  {item.userName || 'Utilisateur'}
                </Text>

                <Text style={styles.dateAvis}>
                  {formaterDate(item.createdAt)}
                </Text>
              </View>

              {afficherEtoiles(item.note)}

              <Text style={styles.commentaireAvis}>
                {item.commentaire}
              </Text>

              {item.userId === user?.uid && (
                <Text style={styles.monAvis}>
                  Votre avis
                </Text>
              )}
            </View>
          ))
        )}
      </View>

      <Text style={styles.piedPage}>
        Informations fournies par TMDB
      </Text>
    </ScrollView>
  );
}

// STYLES
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#090909',
  },

  centre: {
    flex: 1,
    backgroundColor: '#090909',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 25,
  },

  texteChargement: {
    color: '#FFFFFF',
    marginTop: 15,
  },

  titreErreur: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
  },

  texteErreur: {
    color: '#AAAAAA',
    textAlign: 'center',
    marginTop: 12,
  },

  boutonRetour: {
    backgroundColor: '#E50914',
    padding: 12,
    borderRadius: 8,
    marginTop: 20,
  },

  boutonRetourHaut: {
    margin: 16,
    alignSelf: 'flex-start',
    backgroundColor: '#242424',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
  },

  texteRetour: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 15,
  },

  enteteFilm: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginBottom: 20,
  },

  affiche: {
    width: 135,
    height: 205,
    borderRadius: 10,
    backgroundColor: '#222222',
  },

  afficheVide: {
    justifyContent: 'center',
    alignItems: 'center',
  },

  texteAfficheVide: {
    color: '#AAAAAA',
    textAlign: 'center',
    fontSize: 12,
  },

  informationsFilm: {
    flex: 1,
    marginLeft: 15,
    justifyContent: 'center',
  },

  titreFilm: {
    color: '#FFFFFF',
    fontSize: 21,
    fontWeight: '900',
    marginBottom: 8,
  },

  titreOriginal: {
    color: '#888888',
    fontSize: 12,
    marginBottom: 8,
  },

  noteFilm: {
    color: '#F5C518',
    fontSize: 15,
    fontWeight: 'bold',
    marginBottom: 12,
  },

  information: {
    color: '#BBBBBB',
    fontSize: 12,
    marginBottom: 7,
  },

  section: {
    marginHorizontal: 16,
    marginBottom: 24,
  },

  titreSection: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: 'bold',
    marginBottom: 13,
  },

  listeGenres: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },

  genre: {
    backgroundColor: '#292929',
    borderRadius: 20,
    paddingHorizontal: 13,
    paddingVertical: 8,
    marginRight: 8,
    marginBottom: 8,
  },

  texteGenre: {
    color: '#FFFFFF',
    fontSize: 12,
  },

  synopsis: {
    color: '#BBBBBB',
    fontSize: 14,
    lineHeight: 23,
  },

  ligneActeur: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: '#292929',
    paddingVertical: 10,
  },

  nomActeur: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: 'bold',
    flex: 1,
  },

  personnage: {
    color: '#999999',
    fontSize: 12,
    flex: 1,
    textAlign: 'right',
  },

  sectionAvis: {
    marginHorizontal: 16,
    marginBottom: 20,
  },

  formulaireAvis: {
    backgroundColor: '#191919',
    padding: 15,
    borderRadius: 12,
    marginBottom: 20,
  },

  titreFormulaire: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 15,
  },

  label: {
    color: '#BBBBBB',
    fontSize: 13,
    marginBottom: 8,
  },

  choixNotes: {
    flexDirection: 'row',
    marginBottom: 15,
  },

  etoileChoix: {
    color: '#555555',
    fontSize: 32,
    marginRight: 9,
  },

  etoileSelectionnee: {
    color: '#F5C518',
  },

  inputCommentaire: {
    minHeight: 110,
    backgroundColor: '#252525',
    borderRadius: 8,
    padding: 12,
    color: '#FFFFFF',
    fontSize: 13,
  },

  compteur: {
    color: '#888888',
    textAlign: 'right',
    fontSize: 11,
    marginTop: 6,
  },

  boutonPublier: {
    backgroundColor: '#E50914',
    padding: 13,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 12,
  },

  boutonDesactive: {
    opacity: 0.6,
  },

  texteBouton: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: 'bold',
  },

  boutonSupprimer: {
    borderWidth: 1,
    borderColor: '#E50914',
    padding: 11,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },

  texteSupprimer: {
    color: '#FF5555',
    fontWeight: 'bold',
    fontSize: 13,
  },

  messageConnexion: {
    color: '#AAAAAA',
    fontSize: 12,
    marginTop: 12,
    textAlign: 'center',
  },

  chargementAvis: {
    marginVertical: 25,
  },

  aucunAvis: {
    color: '#999999',
    fontSize: 13,
    textAlign: 'center',
    paddingVertical: 20,
    lineHeight: 20,
  },

  carteAvis: {
    backgroundColor: '#191919',
    padding: 15,
    borderRadius: 10,
    marginBottom: 12,
  },

  enteteAvis: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },

  nomUtilisateur: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
    flex: 1,
  },

  dateAvis: {
    color: '#888888',
    fontSize: 10,
  },

  etoiles: {
    color: '#F5C518',
    fontSize: 17,
    marginBottom: 8,
  },

  commentaireAvis: {
    color: '#CCCCCC',
    fontSize: 13,
    lineHeight: 20,
  },

  monAvis: {
    color: '#E50914',
    fontSize: 11,
    fontWeight: 'bold',
    marginTop: 10,
  },

  piedPage: {
    color: '#666666',
    textAlign: 'center',
    fontSize: 11,
    marginVertical: 20,
  },
});

