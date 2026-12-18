
import React, { useState, useEffect, useCallback } from 'react';

import {
  View,
  Text,
  Image,
  ScrollView,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  useWindowDimensions,
  StatusBar,
} from 'react-native';

import {
  getFilmsPopulaires,
  getFilmsTendance,
  getUrlAffiche,
} from '../services/api/tmdb';

const COLORS = {
  background: '#080B12',
  surface: '#111827',
  red: '#E50914',
  white: '#FFFFFF',
  gray: '#A0A8B8',
  gold: '#F5C518',
};

// CARTE D'UN FILM
function CarteFilm({ film, onPress, largeur }) {
  const image = getUrlAffiche(film.poster_path, 'w500');

  return (
    <TouchableOpacity
      style={[styles.carteFilm, { width: largeur }]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <View style={styles.conteneurAffiche}>
        {image ? (
          <Image
            source={{ uri: image }}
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

        <View style={styles.noteBadge}>
          <Text style={styles.noteBadgeTexte}>
            ★ {film.vote_average
              ? film.vote_average.toFixed(1)
              : 'N/A'}
          </Text>
        </View>
      </View>

      <Text style={styles.titreFilm} numberOfLines={2}>
        {film.title || film.name}
      </Text>

      <Text style={styles.anneeFilm}>
        {film.release_date
          ? film.release_date.substring(0, 4)
          : 'Date inconnue'}
      </Text>
    </TouchableOpacity>
  );
}

// SECTION DE FILMS
function SectionFilms({
  titre,
  films,
  onVoirTout,
  onOuvrirFilm,
  largeurCarte,
}) {
  if (!films || films.length === 0) {
    return null;
  }

  return (
    <View style={styles.section}>
      <View style={styles.enteteSection}>
        <Text style={styles.titreSection}>{titre}</Text>

        <TouchableOpacity onPress={onVoirTout}>
          <Text style={styles.voirTout}>
            Voir tout ›
          </Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={films}
        horizontal
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <CarteFilm
            film={item}
            largeur={largeurCarte}
            onPress={() => onOuvrirFilm(item)}
          />
        )}
        contentContainerStyle={styles.listeFilms}
      />
    </View>
  );
}

// ECRAN D'ACCUEIL
export default function HomeScreen({ navigation }) {
  const { width } = useWindowDimensions();

  const estGrandEcran = width >= 900;

  const largeurCarte = estGrandEcran
    ? 175
    : width >= 600
      ? 155
      : 125;

  const [filmsPopulaires, setFilmsPopulaires] = useState([]);
  const [filmsTendance, setFilmsTendance] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState('');

  const filmPrincipal = filmsTendance[0] || filmsPopulaires[0];

  // NAVIGATION
  const ouvrirCatalogue = (type) => {
    navigation.getParent()?.navigate('ListeFilms', { type });
  };

  const ouvrirDetailsFilm = (film) => {
    navigation.getParent()?.navigate('DetailFilm', {
      filmId: film.id,
    });
  };

  // CHARGEMENT DES FILMS
  const chargerFilms = useCallback(async () => {
    try {
      setChargement(true);
      setErreur('');

      const [populaires, tendances] = await Promise.all([
        getFilmsPopulaires(),
        getFilmsTendance(),
      ]);

      setFilmsPopulaires(populaires);
      setFilmsTendance(tendances);
    } catch (error) {
      console.log('Erreur TMDB :', error.message);
      setErreur(error.message);
    } finally {
      setChargement(false);
    }
  }, []);

  useEffect(() => {
    chargerFilms();
  }, [chargerFilms]);

  if (chargement) {
    return (
      <View style={styles.centre}>
        <StatusBar barStyle="light-content" />

        <Text style={styles.logoChargement}>
          CINE<Text style={styles.rouge}>MANAGER</Text>
        </Text>

        <ActivityIndicator
          size="large"
          color={COLORS.red}
          style={{ marginTop: 25 }}
        />

        <Text style={styles.texteChargement}>
          Préparation de votre univers cinéma...
        </Text>
      </View>
    );
  }

  if (erreur) {
    return (
      <View style={styles.centre}>
        <Text style={styles.titreErreur}>
          Impossible de charger les films
        </Text>

        <Text style={styles.texteErreur}>
          {erreur}
        </Text>

        <TouchableOpacity
          style={styles.boutonRouge}
          onPress={chargerFilms}
        >
          <Text style={styles.texteBouton}>
            Réessayer
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  const imageFond = filmPrincipal?.backdrop_path
    ? getUrlAffiche(filmPrincipal.backdrop_path, 'original')
    : filmPrincipal?.poster_path
      ? getUrlAffiche(filmPrincipal.poster_path, 'original')
      : null;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* NAVIGATION FIXE */}
      <View style={styles.navigation}>
        <TouchableOpacity
          onPress={() => navigation.navigate('Accueil')}
        >
          <Text style={styles.logo}>
            CINE<Text style={styles.rouge}>MANAGER</Text>
          </Text>
        </TouchableOpacity>

        <View style={styles.liensNavigation}>
          <TouchableOpacity
            onPress={() => navigation.navigate('Accueil')}
          >
            <Text style={styles.lienActif}>Accueil</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => navigation.navigate('Recherche')}
          >
            <Text style={styles.lien}>Recherche</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => ouvrirCatalogue('populaires')}
          >
            <Text style={styles.lien}>Films</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => navigation.navigate('Profil')}
          >
            <Text style={styles.lien}>Mon profil</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* CONTENU DEFILANT */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* BANNIERE PRINCIPALE */}
        {filmPrincipal && (
          <View style={[
            styles.hero,
            estGrandEcran && styles.heroPC,
          ]}>
            {imageFond && (
              <Image
                source={{ uri: imageFond }}
                style={styles.heroImage}
                resizeMode="cover"
              />
            )}

            <View style={styles.heroOverlay} />

            <View style={styles.heroContenu}>
              <View style={styles.badgeOriginal}>
                <Text style={styles.badgeOriginalTexte}>
                  À LA UNE
                </Text>
              </View>

              <Text
                style={[
                  styles.heroTitre,
                  estGrandEcran && styles.heroTitrePC,
                ]}
                numberOfLines={3}
              >
                {filmPrincipal.title || filmPrincipal.name}
              </Text>

              <View style={styles.informationsFilm}>
                <Text style={styles.noteHero}>
                  ★ {filmPrincipal.vote_average
                    ? filmPrincipal.vote_average.toFixed(1)
                    : 'N/A'} / 10
                </Text>

                <Text style={styles.separateur}>•</Text>

                <Text style={styles.informationHero}>
                  {filmPrincipal.release_date
                    ? filmPrincipal.release_date.substring(0, 4)
                    : 'Film'}
                </Text>

                <Text style={styles.separateur}>•</Text>

                <Text style={styles.informationHero}>
                  Film
                </Text>
              </View>

              <Text
                style={[
                  styles.heroDescription,
                  estGrandEcran && styles.heroDescriptionPC,
                ]}
                numberOfLines={estGrandEcran ? 4 : 3}
              >
                {filmPrincipal.overview ||
                  'Découvrez ce film dans votre univers CineManager.'}
              </Text>

              <View style={styles.heroBoutons}>
                <TouchableOpacity
                  style={styles.boutonRouge}
                  onPress={() => ouvrirDetailsFilm(filmPrincipal)}
                >
                  <Text style={styles.texteBouton}>
                    ▶  Voir les détails
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.boutonSecondaire}
                  onPress={() => ouvrirCatalogue('tendance')}
                >
                  <Text style={styles.texteBoutonSecondaire}>
                    Explorer les films
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}

        {/* INTRODUCTION */}
        <View style={styles.introduction}>
          <Text style={styles.introductionTitre}>
            Votre prochain film préféré vous attend.
          </Text>

          <Text style={styles.introductionDescription}>
            Explorez les dernières sorties et les films
            les plus appréciés.
          </Text>
        </View>

        {/* TENDANCES */}
        <SectionFilms
          titre="Tendances de la semaine"
          films={filmsTendance}
          largeurCarte={largeurCarte}
          onVoirTout={() => ouvrirCatalogue('tendance')}
          onOuvrirFilm={ouvrirDetailsFilm}
        />

        {/* POPULAIRES */}
        <SectionFilms
          titre="Les plus populaires"
          films={filmsPopulaires}
          largeurCarte={largeurCarte}
          onVoirTout={() => ouvrirCatalogue('populaires')}
          onOuvrirFilm={ouvrirDetailsFilm}
        />

        {/* COLLECTION */}
        <View style={styles.collection}>
          <Text style={styles.collectionTitre}>
            Le cinéma, sans limites.
          </Text>

          <Text style={styles.collectionDescription}>
            Retrouvez vos films favoris, découvrez de nouveaux
            univers et partagez vos avis.
          </Text>

          <TouchableOpacity
            style={styles.boutonCollection}
            onPress={() => navigation.navigate('Recherche')}
          >
            <Text style={styles.boutonCollectionTexte}>
              Découvrir le catalogue →
            </Text>
          </TouchableOpacity>
        </View>

        {/* PIED DE PAGE */}
        <View style={styles.footer}>
          <Text style={styles.footerLogo}>
            CINE<Text style={styles.rouge}>MANAGER</Text>
          </Text>

          <Text style={styles.footerTexte}>
            Les données des films sont fournies par TMDB.
          </Text>

          <Text style={styles.footerTexte}>
            CineManager — Votre univers cinéma.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

// STYLES
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  scrollContent: {
    paddingBottom: 30,
  },

  centre: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 25,
  },

  navigation: {
    minHeight: 75,
    paddingHorizontal: 25,
    paddingVertical: 15,
    backgroundColor: '#080B12',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 15,
    zIndex: 10,
    elevation: 10,
  },

  logo: {
    color: COLORS.white,
    fontSize: 23,
    fontWeight: '900',
    letterSpacing: 1.5,
  },

  logoChargement: {
    color: COLORS.white,
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: 2,
  },

  rouge: {
    color: COLORS.red,
  },

  liensNavigation: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 20,
  },

  lien: {
    color: '#B8C0CE',
    fontSize: 13,
    fontWeight: '600',
  },

  lienActif: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '800',
  },

  // BANNIERE
  hero: {
    height: 510,
    backgroundColor: '#172033',
    justifyContent: 'flex-end',
    position: 'relative',
    overflow: 'hidden',
  },

  heroPC: {
    height: 600,
  },

  heroImage: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },

  heroOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(4,7,14,0.57)',
  },

  heroContenu: {
    paddingHorizontal: 25,
    paddingBottom: 38,
    maxWidth: 800,
  },

  badgeOriginal: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.red,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
    marginBottom: 16,
  },

  badgeOriginalTexte: {
    color: COLORS.white,
    fontWeight: '900',
    fontSize: 10,
    letterSpacing: 1.5,
  },

  heroTitre: {
    color: COLORS.white,
    fontSize: 35,
    fontWeight: '900',
    lineHeight: 42,
    marginBottom: 13,
  },

  heroTitrePC: {
    fontSize: 55,
    lineHeight: 65,
  },

  informationsFilm: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 15,
  },

  noteHero: {
    color: COLORS.gold,
    fontSize: 14,
    fontWeight: 'bold',
  },

  separateur: {
    color: '#AAB0BD',
  },

  informationHero: {
    color: '#E0E4EC',
    fontSize: 13,
  },

  heroDescription: {
    color: '#E1E5EC',
    fontSize: 14,
    lineHeight: 22,
    marginBottom: 22,
  },

  heroDescriptionPC: {
    fontSize: 15,
    lineHeight: 25,
    maxWidth: 620,
  },

  heroBoutons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },

  boutonRouge: {
    backgroundColor: COLORS.red,
    paddingHorizontal: 21,
    paddingVertical: 13,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },

  texteBouton: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '800',
  },

  boutonSecondaire: {
    backgroundColor: 'rgba(255,255,255,0.16)',
    paddingHorizontal: 20,
    paddingVertical: 13,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
  },

  texteBoutonSecondaire: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '700',
  },

  // INTRODUCTION
  introduction: {
    paddingHorizontal: 22,
    paddingTop: 30,
    paddingBottom: 20,
  },

  introductionTitre: {
    color: COLORS.white,
    fontSize: 19,
    fontWeight: '800',
    marginBottom: 7,
  },

  introductionDescription: {
    color: COLORS.gray,
    fontSize: 13,
    lineHeight: 20,
  },

  // SECTIONS
  section: {
    marginTop: 18,
    marginBottom: 15,
  },

  enteteSection: {
    paddingHorizontal: 22,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 15,
  },

  titreSection: {
    color: COLORS.white,
    fontSize: 19,
    fontWeight: '900',
    flex: 1,
  },

  voirTout: {
    color: '#66A9FF',
    fontSize: 12,
    fontWeight: '700',
    marginLeft: 10,
  },

  listeFilms: {
    paddingHorizontal: 22,
  },

  carteFilm: {
    marginRight: 14,
  },

  conteneurAffiche: {
    position: 'relative',
    borderRadius: 9,
    overflow: 'hidden',
    backgroundColor: '#202A3A',
  },

  affiche: {
    width: '100%',
    height: 195,
    borderRadius: 9,
    backgroundColor: '#202A3A',
  },

  afficheVide: {
    justifyContent: 'center',
    alignItems: 'center',
  },

  texteAfficheVide: {
    color: COLORS.gray,
    fontSize: 11,
  },

  noteBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: 'rgba(0,0,0,0.82)',
    paddingHorizontal: 7,
    paddingVertical: 5,
    borderRadius: 5,
  },

  noteBadgeTexte: {
    color: COLORS.gold,
    fontSize: 11,
    fontWeight: '800',
  },

  titreFilm: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '700',
    marginTop: 9,
    minHeight: 32,
  },

  anneeFilm: {
    color: COLORS.gray,
    fontSize: 11,
    marginTop: 3,
  },

  // COLLECTION
  collection: {
    marginHorizontal: 22,
    marginTop: 35,
    padding: 25,
    backgroundColor: '#14243B',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#24466D',
  },

  collectionTitre: {
    color: COLORS.white,
    fontSize: 22,
    fontWeight: '900',
    marginBottom: 10,
  },

  collectionDescription: {
    color: '#C4D0E1',
    fontSize: 13,
    lineHeight: 21,
    marginBottom: 18,
  },

  boutonCollection: {
    alignSelf: 'flex-start',
    backgroundColor: '#2467AE',
    paddingHorizontal: 17,
    paddingVertical: 11,
    borderRadius: 6,
  },

  boutonCollectionTexte: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '800',
  },

  // FOOTER
  footer: {
    alignItems: 'center',
    paddingTop: 40,
    paddingHorizontal: 20,
  },

  footerLogo: {
    color: COLORS.white,
    fontSize: 19,
    fontWeight: '900',
    letterSpacing: 1,
    marginBottom: 12,
  },

  footerTexte: {
    color: '#70798A',
    fontSize: 11,
    marginBottom: 5,
    textAlign: 'center',
  },

  texteChargement: {
    color: COLORS.gray,
    marginTop: 17,
    fontSize: 13,
  },

  titreErreur: {
    color: COLORS.white,
    fontSize: 19,
    fontWeight: 'bold',
    textAlign: 'center',
  },

  texteErreur: {
    color: COLORS.gray,
    fontSize: 13,
    textAlign: 'center',
    marginTop: 12,
  },
});
