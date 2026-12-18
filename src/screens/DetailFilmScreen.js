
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
  useWindowDimensions,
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

// COULEURS
const COULEURS = {
  fond: '#090B10',
  carte: '#151923',
  carteSecondaire: '#1D2330',
  rouge: '#E50914',
  blanc: '#FFFFFF',
  texte: '#C5CAD4',
  secondaire: '#858D9C',
  jaune: '#F5C518',
  bordure: '#292F3B',
};

// ECRAN DES DETAILS D'UN FILM
export default function DetailFilmScreen({ route, navigation }) {
  const filmId = route.params?.filmId;

  const { user } = useAuth();
  const { width } = useWindowDimensions();

  const compact = width < 650;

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
          setErreur(
            error.message || 'Impossible de charger le film.'
          );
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
          'Impossible de récupérer les avis.'
        );
      }
    );

    return unsubscribe;
  }, [filmId]);

  // RECUPERER L'AVIS DE L'UTILISATEUR CONNECTE
  const monAvis = avis.find(
    (item) => item.userId === user?.uid
  );

  // CALCULER LA MOYENNE DES AVIS
  const moyenneAvis =
    avis.length > 0
      ? (
          avis.reduce((total, item) => total + Number(item.note || 0), 0) /
          avis.length
        ).toFixed(1)
      : '0.0';

  // PREPARER LA MODIFICATION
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
        'Connexion nécessaire',
        'Connectez-vous pour publier un avis.'
      );
      return;
    }

    if (!commentaire.trim()) {
      Alert.alert(
        'Commentaire obligatoire',
        'Veuillez écrire votre commentaire.'
      );
      return;
    }

    try {
      setPublication(true);

      if (monAvis) {
        await modifierAvisFilm(monAvis.id, {
          note,
          commentaire: commentaire.trim(),
        });

        Alert.alert(
          'Succès',
          'Votre avis a été modifié.'
        );
      } else {
        await ajouterAvisFilm({
          filmId,
          userId: user.uid,
          userName: user.displayName || user.email || 'Utilisateur',
          note,
          commentaire: commentaire.trim(),
        });

        Alert.alert(
          'Succès',
          'Votre avis a été publié.'
        );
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
                'Succès',
                'Votre avis a été supprimé.'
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
  function afficherEtoiles(valeur, taille = 18) {
    const nombre = Math.max(
      0,
      Math.min(5, Math.round(Number(valeur) || 0))
    );

    return (
      <Text style={[styles.etoiles, { fontSize: taille }]}>
        {'★'.repeat(nombre)}
        {'☆'.repeat(5 - nombre)}
      </Text>
    );
  }

  // FORMATER UNE DATE FIRESTORE
  function formaterDate(date) {
    if (!date) {
      return 'Date inconnue';
    }

    try {
      const vraieDate =
        typeof date.toDate === 'function'
          ? date.toDate()
          : new Date(date);

      if (Number.isNaN(vraieDate.getTime())) {
        return 'Date inconnue';
      }

      return vraieDate.toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      });
    } catch {
      return 'Date inconnue';
    }
  }

  // FORMATER LA DATE DE SORTIE
  function formaterSortie(date) {
    if (!date) {
      return 'Non disponible';
    }

    const morceaux = date.split('-');

    if (morceaux.length !== 3) {
      return date;
    }

    return `${morceaux[2]}/${morceaux[1]}/${morceaux[0]}`;
  }

  // CHARGEMENT DU FILM
  if (chargement) {
    return (
      <View style={styles.centre}>
        <ActivityIndicator
          size="large"
          color={COULEURS.rouge}
        />

        <Text style={styles.texteChargement}>
          Chargement des détails du film...
        </Text>
      </View>
    );
  }

  // ERREUR DE CHARGEMENT
  if (erreur || !film) {
    return (
      <View style={styles.centre}>
        <Text style={styles.iconeErreur}>!</Text>

        <Text style={styles.titreErreur}>
          Film indisponible
        </Text>

        <Text style={styles.texteErreur}>
          {erreur || 'Impossible de récupérer les informations.'}
        </Text>

        <TouchableOpacity
          style={styles.boutonRetourErreur}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.texteBouton}>
            Retour
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  // INFORMATIONS DU FILM
  const affiche = getUrlAffiche(film.poster_path, 'w500');

  const genres = film.genres || [];
  const acteurs = film.credits?.cast?.slice(0, 8) || [];

  const realisateurs =
    film.credits?.crew?.filter(
      (personne) => personne.job === 'Director'
    ) || [];

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contenu}
      showsVerticalScrollIndicator={false}
    >
      <View
        style={[
          styles.page,
          { maxWidth: 1050 },
        ]}
      >
        {/* BOUTON RETOUR */}
        <TouchableOpacity
          style={styles.boutonRetourHaut}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.texteRetour}>
            ‹  Retour
          </Text>
        </TouchableOpacity>

        {/* PRESENTATION DU FILM */}
        <View
          style={[
            styles.enteteFilm,
            compact && styles.enteteFilmCompact,
          ]}
        >
          {affiche ? (
            <Image
              source={{ uri: affiche }}
              style={[
                styles.affiche,
                compact && styles.afficheCompact,
              ]}
              resizeMode="cover"
            />
          ) : (
            <View
              style={[
                styles.affiche,
                styles.afficheVide,
                compact && styles.afficheCompact,
              ]}
            >
              <Text style={styles.texteAfficheVide}>
                Affiche indisponible
              </Text>
            </View>
          )}

          <View
            style={[
              styles.informationsFilm,
              compact && styles.informationsFilmCompact,
            ]}
          >
            <Text style={styles.surtitre}>
              FICHE DU FILM
            </Text>

            <Text style={styles.titreFilm}>
              {film.title}
            </Text>

            {film.original_title &&
              film.original_title !== film.title && (
                <Text style={styles.titreOriginal}>
                  {film.original_title}
                </Text>
              )}

            <View style={styles.noteFilmContainer}>
              {afficherEtoiles(
                Number(film.vote_average || 0) / 2,
                19
              )}

              <Text style={styles.noteFilm}>
                {Number(film.vote_average || 0).toFixed(1)}
                <Text style={styles.noteSurDix}> / 10</Text>
              </Text>
            </View>

            <View style={styles.ligneInformations}>
              <View style={styles.informationBadge}>
                <Text style={styles.informationBadgeTexte}>
                  SORTIE
                </Text>
                <Text style={styles.informationValeur}>
                  {formaterSortie(film.release_date)}
                </Text>
              </View>

              <View style={styles.informationBadge}>
                <Text style={styles.informationBadgeTexte}>
                  DURÉE
                </Text>
                <Text style={styles.informationValeur}>
                  {film.runtime
                    ? `${film.runtime} min`
                    : 'Non disponible'}
                </Text>
              </View>

              <View style={styles.informationBadge}>
                <Text style={styles.informationBadgeTexte}>
                  LANGUE
                </Text>
                <Text style={styles.informationValeur}>
                  {film.original_language?.toUpperCase() || 'N/A'}
                </Text>
              </View>
            </View>

            {realisateurs.length > 0 && (
              <View style={styles.realisateur}>
                <Text style={styles.labelSecondaire}>
                  Réalisation
                </Text>

                <Text style={styles.texteRealisateur}>
                  {realisateurs
                    .map((personne) => personne.name)
                    .join(', ')}
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* GENRES */}
        <View style={styles.section}>
          <Text style={styles.titreSection}>
            Genres
          </Text>

          <View style={styles.listeGenres}>
            {genres.length > 0 ? (
              genres.map((genre) => (
                <View key={genre.id} style={styles.genre}>
                  <Text style={styles.texteGenre}>
                    {genre.name}
                  </Text>
                </View>
              ))
            ) : (
              <Text style={styles.texteSecondaire}>
                Aucun genre disponible.
              </Text>
            )}
          </View>
        </View>

        {/* SYNOPSIS */}
        <View style={styles.section}>
          <Text style={styles.titreSection}>
            Synopsis
          </Text>

          <View style={styles.carteSynopsis}>
            <Text style={styles.synopsis}>
              {film.overview || 'Aucun synopsis disponible pour ce film.'}
            </Text>
          </View>
        </View>

        {/* DISTRIBUTION */}
        <View style={styles.section}>
          <View style={styles.titreSectionLigne}>
            <Text style={styles.titreSection}>
              Distribution principale
            </Text>

            <Text style={styles.nombreActeurs}>
              {acteurs.length} acteurs
            </Text>
          </View>

          {acteurs.length > 0 ? (
            <View style={styles.listeActeurs}>
              {acteurs.map((acteur) => (
                <View
                  key={acteur.id}
                  style={styles.carteActeur}
                >
                  {acteur.profile_path ? (
                    <Image
                      source={{
                        uri: getUrlAffiche(
                          acteur.profile_path,
                          'w185'
                        ),
                      }}
                      style={styles.photoActeur}
                    />
                  ) : (
                    <View style={styles.photoActeurVide}>
                      <Text style={styles.initialeActeur}>
                        {acteur.name?.charAt(0) || '?'}
                      </Text>
                    </View>
                  )}

                  <View style={styles.informationsActeur}>
                    <Text
                      style={styles.nomActeur}
                      numberOfLines={2}
                    >
                      {acteur.name}
                    </Text>

                    <Text
                      style={styles.personnage}
                      numberOfLines={2}
                    >
                      {acteur.character || 'Rôle inconnu'}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          ) : (
            <Text style={styles.texteSecondaire}>
              Aucune information sur la distribution.
            </Text>
          )}
        </View>

        {/* SECTION AVIS */}
        <View style={styles.sectionAvis}>
          <View style={styles.titreSectionLigne}>
            <Text style={styles.titreSection}>
              Avis des utilisateurs
            </Text>

            <View style={styles.badgeNombreAvis}>
              <Text style={styles.badgeNombreAvisTexte}>
                {avis.length}
              </Text>
            </View>
          </View>

          {/* RESUME DES AVIS */}
          <View style={styles.resumeAvis}>
            <View>
              <Text style={styles.moyenneAvis}>
                {moyenneAvis}
                <Text style={styles.noteSurDix}> / 5</Text>
              </Text>

              {afficherEtoiles(Number(moyenneAvis), 18)}

              <Text style={styles.texteSecondaire}>
                Moyenne des notes
              </Text>
            </View>

            <View style={styles.separateurResume} />

            <View>
              <Text style={styles.nombreAvisResume}>
                {avis.length}
              </Text>

              <Text style={styles.texteSecondaire}>
                {avis.length > 1 ? 'Avis publiés' : 'Avis publié'}
              </Text>
            </View>
          </View>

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
                  style={styles.boutonEtoile}
                  activeOpacity={0.7}
                >
                  <Text
                    style={[
                      styles.etoileChoix,
                      valeur <= note && styles.etoileSelectionnee,
                    ]}
                  >
                    ★
                  </Text>
                </TouchableOpacity>
              ))}

              <Text style={styles.noteSelectionnee}>
                {note} / 5
              </Text>
            </View>

            <Text style={styles.label}>
              Votre commentaire
            </Text>

            <TextInput
              style={styles.inputCommentaire}
              value={commentaire}
              onChangeText={setCommentaire}
              placeholder="Partagez votre avis sur ce film..."
              placeholderTextColor="#737B89"
              multiline
              textAlignVertical="top"
              maxLength={1000}
              editable={!!user && !publication}
            />

            <Text style={styles.compteur}>
              {commentaire.length} / 1000 caractères
            </Text>

            {user ? (
              <>
                <TouchableOpacity
                  style={[
                    styles.boutonPublier,
                    (publication || !commentaire.trim()) &&
                      styles.boutonDesactive,
                  ]}
                  onPress={publierAvis}
                  disabled={publication || !commentaire.trim()}
                  activeOpacity={0.8}
                >
                  {publication ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <Text style={styles.texteBouton}>
                      {monAvis
                        ? 'Enregistrer les modifications'
                        : 'Publier mon avis'}
                    </Text>
                  )}
                </TouchableOpacity>

                {monAvis && (
                  <TouchableOpacity
                    style={styles.boutonSupprimer}
                    onPress={confirmerSuppression}
                    disabled={publication}
                  >
                    <Text style={styles.texteSupprimer}>
                      Supprimer mon avis
                    </Text>
                  </TouchableOpacity>
                )}
              </>
            ) : (
              <View style={styles.messageConnexion}>
                <Text style={styles.messageConnexionTitre}>
                  Connexion nécessaire
                </Text>

                <Text style={styles.messageConnexionTexte}>
                  Connectez-vous pour noter ce film et publier un avis.
                </Text>
              </View>
            )}
          </View>

          {/* LISTE DES AVIS */}
          <View style={styles.listeAvis}>
            <Text style={styles.sousTitreAvis}>
              Tous les avis
            </Text>

            {chargementAvis ? (
              <ActivityIndicator
                color={COULEURS.rouge}
                size="large"
                style={styles.chargementAvis}
              />
            ) : avis.length === 0 ? (
              <View style={styles.aucunAvis}>
                <Text style={styles.iconeAucunAvis}>
                  ★
                </Text>

                <Text style={styles.titreAucunAvis}>
                  Aucun avis pour le moment
                </Text>

                <Text style={styles.texteAucunAvis}>
                  Soyez le premier à donner votre avis sur ce film.
                </Text>
              </View>
            ) : (
              avis.map((item) => (
                <View
                  key={item.id}
                  style={styles.carteAvis}
                >
                  <View style={styles.enteteAvis}>
                    <View style={styles.avatarUtilisateur}>
                      <Text style={styles.initialeUtilisateur}>
                        {(item.userName || 'U').charAt(0).toUpperCase()}
                      </Text>
                    </View>

                    <View style={styles.identiteUtilisateur}>
                      <Text style={styles.nomUtilisateur}>
                        {item.userName || 'Utilisateur'}
                      </Text>

                      <Text style={styles.dateAvis}>
                        {formaterDate(item.createdAt)}
                      </Text>
                    </View>

                    <View style={styles.noteAvis}>
                      {afficherEtoiles(item.note, 15)}
                      <Text style={styles.noteAvisTexte}>
                        {item.note} / 5
                      </Text>
                    </View>
                  </View>

                  <Text style={styles.commentaireAvis}>
                    {item.commentaire}
                  </Text>

                  {item.userId === user?.uid && (
                    <View style={styles.indicateurMonAvis}>
                      <Text style={styles.monAvis}>
                        Votre avis
                      </Text>

                      <TouchableOpacity
                        onPress={preparerModification}
                      >
                        <Text style={styles.lienModifier}>
                          Modifier
                        </Text>
                      </TouchableOpacity>
                    </View>
                  )}
                </View>
              ))
            )}
          </View>
        </View>

        {/* PIED DE PAGE */}
        <Text style={styles.piedPage}>
          Données et informations fournies par TMDB
        </Text>
      </View>
    </ScrollView>
  );
}

// STYLES
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COULEURS.fond,
  },

  contenu: {
    paddingBottom: 30,
  },

  page: {
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: 18,
  },

  centre: {
    flex: 1,
    minHeight: 400,
    backgroundColor: COULEURS.fond,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 25,
  },

  texteChargement: {
    color: COULEURS.blanc,
    marginTop: 16,
    fontSize: 14,
  },

  iconeErreur: {
    color: COULEURS.rouge,
    fontSize: 42,
    fontWeight: 'bold',
    marginBottom: 12,
  },

  titreErreur: {
    color: COULEURS.blanc,
    fontSize: 22,
    fontWeight: 'bold',
  },

  texteErreur: {
    color: COULEURS.texte,
    textAlign: 'center',
    marginTop: 12,
    lineHeight: 22,
  },

  boutonRetourErreur: {
    backgroundColor: COULEURS.rouge,
    paddingVertical: 13,
    paddingHorizontal: 24,
    borderRadius: 8,
    marginTop: 22,
  },

  boutonRetourHaut: {
    alignSelf: 'flex-start',
    backgroundColor: COULEURS.carte,
    paddingVertical: 10,
    paddingHorizontal: 17,
    borderRadius: 8,
    marginTop: 18,
    marginBottom: 22,
    borderWidth: 1,
    borderColor: COULEURS.bordure,
  },

  texteRetour: {
    color: COULEURS.blanc,
    fontSize: 14,
    fontWeight: 'bold',
  },

  enteteFilm: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: COULEURS.carte,
    borderRadius: 16,
    padding: 18,
    marginBottom: 30,
    borderWidth: 1,
    borderColor: COULEURS.bordure,
  },

  enteteFilmCompact: {
    flexDirection: 'column',
    alignItems: 'center',
  },

  affiche: {
    width: 190,
    height: 285,
    borderRadius: 12,
    backgroundColor: COULEURS.carteSecondaire,
  },

  afficheCompact: {
    width: 180,
    height: 270,
    marginBottom: 20,
  },

  afficheVide: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 12,
  },

  texteAfficheVide: {
    color: COULEURS.secondaire,
    textAlign: 'center',
  },

  informationsFilm: {
    flex: 1,
    marginLeft: 24,
    paddingVertical: 5,
  },

  informationsFilmCompact: {
    width: '100%',
    marginLeft: 0,
    alignItems: 'flex-start',
  },

  surtitre: {
    color: COULEURS.rouge,
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 2,
    marginBottom: 10,
  },

  titreFilm: {
    color: COULEURS.blanc,
    fontSize: 27,
    fontWeight: '900',
    lineHeight: 34,
    marginBottom: 7,
  },

  titreOriginal: {
    color: COULEURS.secondaire,
    fontSize: 13,
    marginBottom: 12,
  },

  noteFilmContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 12,
    flexWrap: 'wrap',
  },

  etoiles: {
    color: COULEURS.jaune,
    letterSpacing: 2,
  },

  noteFilm: {
    color: COULEURS.blanc,
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 9,
  },

  noteSurDix: {
    color: COULEURS.secondaire,
    fontSize: 12,
    fontWeight: 'normal',
  },

  ligneInformations: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 12,
  },

  informationBadge: {
    backgroundColor: COULEURS.carteSecondaire,
    padding: 12,
    borderRadius: 9,
    marginRight: 9,
    marginBottom: 9,
    minWidth: 95,
  },

  informationBadgeTexte: {
    color: COULEURS.secondaire,
    fontSize: 9,
    fontWeight: 'bold',
    letterSpacing: 1,
    marginBottom: 6,
  },

  informationValeur: {
    color: COULEURS.blanc,
    fontSize: 13,
    fontWeight: 'bold',
  },

  realisateur: {
    marginTop: 12,
  },

  labelSecondaire: {
    color: COULEURS.secondaire,
    fontSize: 11,
    marginBottom: 5,
  },

  texteRealisateur: {
    color: COULEURS.blanc,
    fontSize: 14,
    fontWeight: 'bold',
  },

  section: {
    marginBottom: 30,
  },

  titreSection: {
    color: COULEURS.blanc,
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15,
  },

  listeGenres: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },

  genre: {
    backgroundColor: COULEURS.carteSecondaire,
    borderWidth: 1,
    borderColor: COULEURS.bordure,
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 9,
    marginRight: 9,
    marginBottom: 9,
  },

  texteGenre: {
    color: COULEURS.blanc,
    fontSize: 12,
    fontWeight: '600',
  },

  carteSynopsis: {
    backgroundColor: COULEURS.carte,
    borderRadius: 12,
    padding: 18,
    borderLeftWidth: 3,
    borderLeftColor: COULEURS.rouge,
  },

  synopsis: {
    color: COULEURS.texte,
    fontSize: 14,
    lineHeight: 25,
  },

  titreSectionLigne: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 15,
  },

  nombreActeurs: {
    color: COULEURS.secondaire,
    fontSize: 12,
  },

  listeActeurs: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },

  carteActeur: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COULEURS.carte,
    width: '48.5%',
    minHeight: 78,
    borderRadius: 10,
    marginBottom: 12,
    padding: 9,
    borderWidth: 1,
    borderColor: COULEURS.bordure,
  },

  photoActeur: {
    width: 48,
    height: 58,
    borderRadius: 7,
    backgroundColor: COULEURS.carteSecondaire,
  },

  photoActeurVide: {
    width: 48,
    height: 58,
    borderRadius: 7,
    backgroundColor: COULEURS.carteSecondaire,
    justifyContent: 'center',
    alignItems: 'center',
  },

  initialeActeur: {
    color: COULEURS.rouge,
    fontSize: 20,
    fontWeight: 'bold',
  },

  informationsActeur: {
    flex: 1,
    marginLeft: 10,
  },

  nomActeur: {
    color: COULEURS.blanc,
    fontSize: 12,
    fontWeight: 'bold',
    marginBottom: 5,
  },

  personnage: {
    color: COULEURS.secondaire,
    fontSize: 11,
  },

  sectionAvis: {
    marginTop: 5,
    marginBottom: 20,
  },

  badgeNombreAvis: {
    backgroundColor: COULEURS.rouge,
    minWidth: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },

  badgeNombreAvisTexte: {
    color: COULEURS.blanc,
    fontSize: 12,
    fontWeight: 'bold',
  },

  resumeAvis: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COULEURS.carte,
    borderRadius: 12,
    padding: 20,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: COULEURS.bordure,
  },

  moyenneAvis: {
    color: COULEURS.blanc,
    fontSize: 27,
    fontWeight: 'bold',
    marginBottom: 5,
  },

  separateurResume: {
    height: 55,
    width: 1,
    backgroundColor: COULEURS.bordure,
    marginHorizontal: 30,
  },

  nombreAvisResume: {
    color: COULEURS.blanc,
    fontSize: 25,
    fontWeight: 'bold',
    marginBottom: 5,
  },

  texteSecondaire: {
    color: COULEURS.secondaire,
    fontSize: 11,
    marginTop: 5,
  },

  formulaireAvis: {
    backgroundColor: COULEURS.carte,
    padding: 20,
    borderRadius: 13,
    marginBottom: 28,
    borderWidth: 1,
    borderColor: COULEURS.bordure,
  },

  titreFormulaire: {
    color: COULEURS.blanc,
    fontSize: 17,
    fontWeight: 'bold',
    marginBottom: 20,
  },

  label: {
    color: COULEURS.texte,
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 10,
  },

  choixNotes: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 22,
  },

  boutonEtoile: {
    paddingRight: 8,
    paddingVertical: 4,
  },

  etoileChoix: {
    color: '#505765',
    fontSize: 31,
  },

  etoileSelectionnee: {
    color: COULEURS.jaune,
  },

  noteSelectionnee: {
    color: COULEURS.blanc,
    fontSize: 13,
    fontWeight: 'bold',
    marginLeft: 12,
  },

  inputCommentaire: {
    minHeight: 125,
    backgroundColor: COULEURS.carteSecondaire,
    borderRadius: 9,
    padding: 14,
    color: COULEURS.blanc,
    fontSize: 13,
    lineHeight: 21,
    borderWidth: 1,
    borderColor: COULEURS.bordure,
  },

  compteur: {
    color: COULEURS.secondaire,
    textAlign: 'right',
    fontSize: 11,
    marginTop: 8,
  },

  boutonPublier: {
    backgroundColor: COULEURS.rouge,
    padding: 15,
    borderRadius: 9,
    alignItems: 'center',
    marginTop: 17,
  },

  boutonDesactive: {
    opacity: 0.5,
  },

  texteBouton: {
    color: COULEURS.blanc,
    fontSize: 13,
    fontWeight: 'bold',
  },

  boutonSupprimer: {
    borderWidth: 1,
    borderColor: COULEURS.rouge,
    padding: 13,
    borderRadius: 9,
    alignItems: 'center',
    marginTop: 11,
  },

  texteSupprimer: {
    color: '#FF646B',
    fontWeight: 'bold',
    fontSize: 13,
  },

  messageConnexion: {
    backgroundColor: COULEURS.carteSecondaire,
    borderRadius: 9,
    padding: 15,
    marginTop: 15,
  },

  messageConnexionTitre: {
    color: COULEURS.blanc,
    fontSize: 13,
    fontWeight: 'bold',
    marginBottom: 6,
  },

  messageConnexionTexte: {
    color: COULEURS.secondaire,
    fontSize: 12,
    lineHeight: 19,
  },

  listeAvis: {
    marginTop: 5,
  },

  sousTitreAvis: {
    color: COULEURS.blanc,
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 15,
  },

  chargementAvis: {
    marginVertical: 30,
  },

  aucunAvis: {
    backgroundColor: COULEURS.carte,
    borderRadius: 12,
    padding: 25,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COULEURS.bordure,
  },

  iconeAucunAvis: {
    color: COULEURS.jaune,
    fontSize: 30,
    marginBottom: 10,
  },

  titreAucunAvis: {
    color: COULEURS.blanc,
    fontSize: 15,
    fontWeight: 'bold',
    textAlign: 'center',
  },

  texteAucunAvis: {
    color: COULEURS.secondaire,
    fontSize: 12,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 19,
  },

  carteAvis: {
    backgroundColor: COULEURS.carte,
    padding: 17,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COULEURS.bordure,
  },

  enteteAvis: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },

  avatarUtilisateur: {
    width: 39,
    height: 39,
    borderRadius: 20,
    backgroundColor: COULEURS.carteSecondaire,
    justifyContent: 'center',
    alignItems: 'center',
  },

  initialeUtilisateur: {
    color: COULEURS.rouge,
    fontSize: 16,
    fontWeight: 'bold',
  },

  identiteUtilisateur: {
    flex: 1,
    marginLeft: 11,
  },

  nomUtilisateur: {
    color: COULEURS.blanc,
    fontSize: 13,
    fontWeight: 'bold',
  },

  dateAvis: {
    color: COULEURS.secondaire,
    fontSize: 10,
    marginTop: 4,
  },

  noteAvis: {
    alignItems: 'flex-end',
  },

  noteAvisTexte: {
    color: COULEURS.secondaire,
    fontSize: 10,
    marginTop: 4,
  },

  commentaireAvis: {
    color: COULEURS.texte,
    fontSize: 13,
    lineHeight: 22,
  },

  indicateurMonAvis: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: COULEURS.bordure,
    marginTop: 14,
    paddingTop: 12,
  },

  monAvis: {
    color: COULEURS.rouge,
    fontSize: 11,
    fontWeight: 'bold',
  },

  lienModifier: {
    color: COULEURS.blanc,
    fontSize: 11,
    fontWeight: 'bold',
  },

  piedPage: {
    color: COULEURS.secondaire,
    textAlign: 'center',
    fontSize: 11,
    marginTop: 20,
    marginBottom: 15,
  },
});
