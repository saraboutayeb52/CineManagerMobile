
import React, { useCallback, useEffect, useState } from 'react';

import {
  View,
  Text,
  Image,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';

import {
  getPageFilmsPopulaires,
  getPageFilmsTendance,
  getUrlAffiche,
} from '../services/api/tmdb';

// CARTE D'UN FILM
function CarteFilm({ film }) {
  const image = getUrlAffiche(film.poster_path);

  const date = film.release_date
    ? new Date(film.release_date).toLocaleDateString('fr-FR')
    : 'Date inconnue';

  return (
    <View style={styles.carteFilm}>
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

      <View style={styles.informations}>
        <Text style={styles.titreFilm} numberOfLines={2}>
          {film.title || film.name || 'Titre inconnu'}
        </Text>

        <View style={styles.ligneInformation}>
          <Text style={styles.etoile}>★</Text>
          <Text style={styles.note}>
            {film.vote_average
              ? film.vote_average.toFixed(1)
              : 'N/A'}
          </Text>
        </View>

        <Text style={styles.date}>{date}</Text>
      </View>
    </View>
  );
}

// ECRAN LISTE DES FILMS
export default function ListeFilmsScreen({ route, navigation }) {
  const type = route.params?.type || 'populaires';

  const estTendance = type === 'tendance';

  const titre = estTendance
    ? 'Tendances de la semaine'
    : 'Films populaires';

  const [films, setFilms] = useState([]);
  const [page, setPage] = useState(1);
  const [nombrePages, setNombrePages] = useState(1);

  const [chargement, setChargement] = useState(true);
  const [chargementSuivant, setChargementSuivant] = useState(false);
  const [erreur, setErreur] = useState('');

  // CHARGER UNE PAGE DE FILMS
  const chargerPage = useCallback(async (numeroPage, nouvelleListe = false) => {
    try {
      if (numeroPage === 1) {
        setChargement(true);
      } else {
        setChargementSuivant(true);
      }

      setErreur('');

      const reponse = estTendance
        ? await getPageFilmsTendance(numeroPage)
        : await getPageFilmsPopulaires(numeroPage);

      const nouveauxFilms = reponse.results || [];

      setFilms((anciensFilms) => {
        if (nouvelleListe) {
          return nouveauxFilms;
        }

        const idsExistants = new Set(
          anciensFilms.map((film) => film.id)
        );

        const filmsUniques = nouveauxFilms.filter(
          (film) => !idsExistants.has(film.id)
        );

        return [...anciensFilms, ...filmsUniques];
      });

      setPage(reponse.page || numeroPage);
      setNombrePages(reponse.total_pages || 1);
    } catch (error) {
      console.log('Erreur chargement catalogue :', error.message);
      setErreur(error.message);
    } finally {
      setChargement(false);
      setChargementSuivant(false);
    }
  }, [estTendance]);

  // CHARGEMENT INITIAL
  useEffect(() => {
    setFilms([]);
    setPage(1);
    setNombrePages(1);
    chargerPage(1, true);
  }, [chargerPage]);

  // CHARGER LA PAGE SUIVANTE
  const chargerPlus = () => {
    if (
      !chargement &&
      !chargementSuivant &&
      page < nombrePages
    ) {
      chargerPage(page + 1);
    }
  };

  // REESSAYER
  const reessayer = () => {
    if (films.length === 0) {
      chargerPage(1, true);
    } else {
      chargerPage(page + 1);
    }
  };

  // CHARGEMENT INITIAL
  if (chargement && films.length === 0) {
    return (
      <View style={styles.centre}>
        <ActivityIndicator size="large" color="#E50914" />
        <Text style={styles.texteChargement}>
          Chargement des films...
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.entete}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.boutonRetour}
        >
          <Text style={styles.texteRetour}>‹ Retour</Text>
        </TouchableOpacity>

        <Text style={styles.titrePage}>{titre}</Text>

        <Text style={styles.sousTitre}>
          {films.length} film(s) affiché(s)
        </Text>
      </View>

      {erreur && films.length === 0 ? (
        <View style={styles.centre}>
          <Text style={styles.titreErreur}>
            Impossible de charger les films
          </Text>

          <Text style={styles.texteErreur}>{erreur}</Text>

          <TouchableOpacity
            style={styles.boutonReessayer}
            onPress={reessayer}
          >
            <Text style={styles.texteBouton}>Réessayer</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={films}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <CarteFilm film={item} />
          )}
          numColumns={2}
          columnWrapperStyle={styles.ligneFilms}
          contentContainerStyle={styles.liste}
          showsVerticalScrollIndicator={false}
          onEndReached={chargerPlus}
          onEndReachedThreshold={0.5}
          ListFooterComponent={
            chargementSuivant ? (
              <View style={styles.piedChargement}>
                <ActivityIndicator
                  size="large"
                  color="#E50914"
                />
                <Text style={styles.texteChargement}>
                  Chargement des films suivants...
                </Text>
              </View>
            ) : page >= nombrePages && films.length > 0 ? (
              <Text style={styles.finListe}>
                Vous avez atteint la fin de la liste.
              </Text>
            ) : erreur ? (
              <TouchableOpacity
                style={styles.boutonReessayer}
                onPress={reessayer}
              >
                <Text style={styles.texteBouton}>
                  Réessayer de charger
                </Text>
              </TouchableOpacity>
            ) : null
          }
        />
      )}
    </View>
  );
}

// STYLES

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#090909',
  },

  entete: {
    paddingHorizontal: 18,
    paddingTop: 28,
    paddingBottom: 20,
    backgroundColor: '#111111',
    borderBottomWidth: 1,
    borderBottomColor: '#292929',
  },

  boutonRetour: {
    backgroundColor: '#242424',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignSelf: 'flex-start',
    marginTop: 8,
    marginBottom: 20,
  },

  texteRetour: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },

  titrePage: {
    color: '#FFFFFF',
    fontSize: 23,
    fontWeight: '900',
  },

  sousTitre: {
    color: '#999999',
    fontSize: 13,
    marginTop: 6,
  },

  liste: {
    paddingHorizontal: 12,
    paddingTop: 16,
    paddingBottom: 25,
  },

  ligneFilms: {
    justifyContent: 'space-between',
  },

  carteFilm: {
    width: '48%',
    backgroundColor: '#151515',
    borderRadius: 10,
    overflow: 'hidden',
    marginBottom: 16,
  },

  affiche: {
    width: '100%',
    height: 245,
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

  informations: {
    padding: 10,
  },

  titreFilm: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
    minHeight: 38,
  },

  ligneInformation: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 7,
  },

  etoile: {
    color: '#F5C518',
    fontSize: 16,
    marginRight: 5,
  },

  note: {
    color: '#BBBBBB',
    fontSize: 12,
  },

  date: {
    color: '#888888',
    fontSize: 11,
    marginTop: 5,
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
    marginTop: 12,
    fontSize: 13,
  },

  titreErreur: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
  },

  texteErreur: {
    color: '#AAAAAA',
    textAlign: 'center',
    marginTop: 10,
  },

  boutonReessayer: {
    backgroundColor: '#E50914',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignSelf: 'center',
    marginTop: 18,
  },

  texteBouton: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },

  piedChargement: {
    paddingVertical: 20,
    alignItems: 'center',
  },

  finListe: {
    color: '#777777',
    textAlign: 'center',
    paddingVertical: 22,
    fontSize: 12,
  },
});
