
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
} from 'react-native';

import {
  getFilmsPopulaires,
  getFilmsTendance,
  getUrlAffiche,
} from '../services/api/tmdb';

// CARTE D'UN FILM
function CarteFilm({ film, onPress }) {
  const image = getUrlAffiche(film.poster_path);

  return (
    <TouchableOpacity
      style={styles.carteFilm}
      onPress={onPress}
      activeOpacity={0.8}
    >
      {image ? (
        <Image
          source={{ uri: image }}
          style={styles.affiche}
          resizeMode="cover"
        />
      ) : (
        <View style={[styles.affiche, styles.afficheVide]}>
          <Text style={styles.texteAfficheVide}>
            Aucune affiche
          </Text>
        </View>
      )}

      <Text style={styles.titreFilm} numberOfLines={2}>
        {film.title || film.name}
      </Text>

      <View style={styles.noteContainer}>
        <Text style={styles.etoile}>★</Text>
        <Text style={styles.note}>
          {film.vote_average
            ? film.vote_average.toFixed(1)
            : 'N/A'}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

// SECTION DE FILMS
function SectionFilms({ titre, films, onVoirTout, onOuvrirFilm }) {
  const apercuFilms = films.slice(0, 10);

  return (
    <View style={styles.section}>
      <TouchableOpacity
        style={styles.enteteSection}
        onPress={onVoirTout}
        activeOpacity={0.7}
      >
        <Text style={styles.titreSection}>{titre}</Text>

        <Text style={styles.voirTout}>
          Voir tout ›
        </Text>
      </TouchableOpacity>

      <FlatList
        data={apercuFilms}
        horizontal
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <CarteFilm
            film={item}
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
  const [filmsPopulaires, setFilmsPopulaires] = useState([]);
  const [filmsTendance, setFilmsTendance] = useState([]);

  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState('');

  // OUVRIR UN CATALOGUE COMPLET
  const ouvrirCatalogue = (type) => {
    navigation.getParent()?.navigate('ListeFilms', { type });
  };

  // OUVRIR LES DETAILS D'UN FILM
  const ouvrirDetailsFilm = (film) => {
    navigation.getParent()?.navigate('DetailFilm', {
      filmId: film.id,
    });
  };

  // CHARGER LES FILMS DEPUIS TMDB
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

  // EXECUTER AU PREMIER AFFICHAGE
  useEffect(() => {
    chargerFilms();
  }, [chargerFilms]);

  // AFFICHAGE DU CHARGEMENT
  if (chargement) {
    return (
      <View style={styles.centre}>
        <ActivityIndicator size="large" color="#E50914" />
        <Text style={styles.texteChargement}>
          Chargement des films...
        </Text>
      </View>
    );
  }

  // AFFICHAGE DES ERREURS
  if (erreur) {
    return (
      <View style={styles.centre}>
        <Text style={styles.iconeErreur}>!</Text>

        <Text style={styles.titreErreur}>
          Impossible de charger les films
        </Text>

        <Text style={styles.texteErreur}>
          {erreur}
        </Text>

        <TouchableOpacity
          style={styles.boutonReessayer}
          onPress={chargerFilms}
        >
          <Text style={styles.texteBouton}>
            Réessayer
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  // AFFICHAGE PRINCIPAL
  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.entete}>
        <Text style={styles.logo}>
          CINE<Text style={styles.rouge}>MANAGER</Text>
        </Text>

        <Text style={styles.sousTitre}>
          Votre univers cinéma
        </Text>
      </View>

      <View style={styles.banniere}>
        <Text style={styles.banniereTitre}>
          Découvrez le cinéma autrement.
        </Text>

        <Text style={styles.banniereDescription}>
          Explorez les dernières tendances et retrouvez
          les films les plus populaires.
        </Text>
      </View>

      {filmsTendance.length > 0 ? (
        <SectionFilms
          titre="Tendances de la semaine"
          films={filmsTendance}
          onVoirTout={() => ouvrirCatalogue('tendance')}
          onOuvrirFilm={ouvrirDetailsFilm}
        />
      ) : (
        <Text style={styles.listeVide}>
          Aucun film tendance disponible.
        </Text>
      )}

      {filmsPopulaires.length > 0 ? (
        <SectionFilms
          titre="Films populaires"
          films={filmsPopulaires}
          onVoirTout={() => ouvrirCatalogue('populaires')}
          onOuvrirFilm={ouvrirDetailsFilm}
        />
      ) : (
        <Text style={styles.listeVide}>
          Aucun film populaire disponible.
        </Text>
      )}

      <Text style={styles.piedPage}>
        Données fournies par TMDB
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

  entete: {
    paddingHorizontal: 20,
    paddingTop: 25,
    paddingBottom: 20,
  },

  logo: {
    color: '#FFFFFF',
    fontSize: 25,
    fontWeight: '900',
    letterSpacing: 2,
  },

  rouge: {
    color: '#E50914',
  },

  sousTitre: {
    color: '#999999',
    fontSize: 13,
    marginTop: 5,
  },

  banniere: {
    backgroundColor: '#191919',
    marginHorizontal: 16,
    padding: 20,
    borderRadius: 14,
    borderLeftWidth: 4,
    borderLeftColor: '#E50914',
    marginBottom: 25,
  },

  banniereTitre: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 10,
  },

  banniereDescription: {
    color: '#AAAAAA',
    fontSize: 14,
    lineHeight: 21,
  },

  section: {
    marginBottom: 25,
  },

  enteteSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginHorizontal: 16,
    marginBottom: 15,
  },

  titreSection: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: 'bold',
    flex: 1,
  },

  voirTout: {
    color: '#E50914',
    fontSize: 13,
    fontWeight: 'bold',
    marginLeft: 8,
  },

  listeFilms: {
    paddingHorizontal: 16,
  },

  carteFilm: {
    width: 145,
    marginRight: 14,
  },

  affiche: {
    width: 145,
    height: 215,
    borderRadius: 10,
    backgroundColor: '#222222',
  },

  afficheVide: {
    justifyContent: 'center',
    alignItems: 'center',
  },

  texteAfficheVide: {
    color: '#888888',
    fontSize: 12,
  },

  titreFilm: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: 'bold',
    marginTop: 9,
    minHeight: 36,
  },

  noteContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 5,
  },

  etoile: {
    color: '#F5C518',
    fontSize: 15,
    marginRight: 5,
  },

  note: {
    color: '#BBBBBB',
    fontSize: 12,
  },

  texteChargement: {
    color: '#FFFFFF',
    marginTop: 15,
    fontSize: 15,
  },

  iconeErreur: {
    color: '#E50914',
    fontSize: 45,
    fontWeight: 'bold',
  },

  titreErreur: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: 15,
  },

  texteErreur: {
    color: '#AAAAAA',
    fontSize: 13,
    textAlign: 'center',
    marginTop: 10,
  },

  boutonReessayer: {
    backgroundColor: '#E50914',
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 8,
    marginTop: 20,
  },

  texteBouton: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },

  listeVide: {
    color: '#AAAAAA',
    marginHorizontal: 16,
    marginBottom: 20,
  },

  piedPage: {
    color: '#666666',
    textAlign: 'center',
    fontSize: 11,
    marginTop: 10,
    marginBottom: 25,
  },
});
