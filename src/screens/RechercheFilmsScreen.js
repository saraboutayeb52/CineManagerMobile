
import React, { useState, useEffect, useRef } from 'react';

import {
  View,
  Text,
  TextInput,
  FlatList,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  ScrollView,
  Keyboard,
} from 'react-native';

import {
  rechercherFilms,
  getGenresFilms,
  filtrerFilms,
  getPageFilmsTendance,
  getUrlAffiche,
} from '../services/api/tmdb';

// ECRAN DE RECHERCHE ET FILTRAGE DES FILMS
export default function RechercheFilmsScreen() {
  const [recherche, setRecherche] = useState('');
  const [genres, setGenres] = useState([]);
  const [genreActif, setGenreActif] = useState('');
  const [noteMin, setNoteMin] = useState(0);

  const [films, setFilms] = useState([]);
  const [page, setPage] = useState(1);
  const [pageMax, setPageMax] = useState(1);

  const [chargement, setChargement] = useState(false);
  const [chargementPlus, setChargementPlus] = useState(false);
  const [erreur, setErreur] = useState('');

  const numeroRequete = useRef(0);

  // CHARGER LES GENRES
  useEffect(() => {
    async function chargerGenres() {
      try {
        const resultat = await getGenresFilms();
        setGenres(resultat);
      } catch (error) {
        console.log('Erreur genres :', error.message);
      }
    }

    chargerGenres();
  }, []);

  // EFFECTUER UNE RECHERCHE
  async function executerRecherche(
    texte,
    genre,
    note,
    numeroPage = 1,
    ajouter = false
  ) {
    const idRequete = ++numeroRequete.current;

    try {
      if (ajouter) {
        setChargementPlus(true);
      } else {
        setChargement(true);
      }

      setErreur('');

      let resultat;

      if (texte.trim().length > 0) {
        resultat = await rechercherFilms(texte.trim(), numeroPage);
      } else if (!genre && note === 0) {
        resultat = await getPageFilmsTendance(numeroPage);
      } else {
        resultat = await filtrerFilms({
          genreId: genre,
          noteMin: note,
          page: numeroPage,
        });
      }

      // IGNORER LES ANCIENNES REQUETES
      if (idRequete !== numeroRequete.current) {
        return;
      }

      let liste = resultat.results || [];

      // APPLIQUER LE FILTRE DE GENRE AUX RECHERCHES
      if (texte.trim() && genre) {
        liste = liste.filter((film) =>
          film.genre_ids?.includes(Number(genre))
        );
      }

      // APPLIQUER LE FILTRE DE NOTE AUX RECHERCHES
      if (texte.trim() && note > 0) {
        liste = liste.filter(
          (film) => Number(film.vote_average) >= note
        );
      }

      if (ajouter) {
        setFilms((anciens) => {
          const ids = new Set(anciens.map((film) => film.id));

          return [
            ...anciens,
            ...liste.filter((film) => !ids.has(film.id)),
          ];
        });
      } else {
        setFilms(liste);
      }

      setPage(numeroPage);
      setPageMax(resultat.total_pages || 1);
    } catch (error) {
      if (idRequete === numeroRequete.current) {
        setErreur(error.message || 'Erreur pendant la recherche.');
      }
    } finally {
      if (idRequete === numeroRequete.current) {
        setChargement(false);
        setChargementPlus(false);
      }
    }
  }

  // RECHERCHE AUTOMATIQUE AVEC DELAI
  useEffect(() => {
    const delai = setTimeout(() => {
      executerRecherche(
        recherche,
        genreActif,
        noteMin,
        1,
        false
      );
    }, recherche.trim() ? 600 : 200);

    return () => clearTimeout(delai);
  }, [recherche, genreActif, noteMin]);

  // CHARGER LA PAGE SUIVANTE
  function chargerPlus() {
    if (
      !chargement &&
      !chargementPlus &&
      page < pageMax
    ) {
      executerRecherche(
        recherche,
        genreActif,
        noteMin,
        page + 1,
        true
      );
    }
  }

  // EFFACER LA RECHERCHE
  function effacerRecherche() {
    setRecherche('');
    Keyboard.dismiss();
  }

  // REINITIALISER LES FILTRES
  function reinitialiser() {
    setRecherche('');
    setGenreActif('');
    setNoteMin(0);
    Keyboard.dismiss();
  }

  // CARTE D'UN FILM
  function afficherFilm({ item }) {
    return (
      <TouchableOpacity
        activeOpacity={0.85}
        style={styles.carteFilm}
      >
        <View style={styles.conteneurAffiche}>
          {item.poster_path ? (
            <Image
              source={{
                uri: getUrlAffiche(item.poster_path, 'w342'),
              }}
              style={styles.affiche}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.afficheVide}>
              <Text style={styles.texteAfficheVide}>
                Affiche indisponible
              </Text>
            </View>
          )}

          <View style={styles.noteBadge}>
            <Text style={styles.noteTexte}>
              ★ {Number(item.vote_average || 0).toFixed(1)}
            </Text>
          </View>
        </View>

        <Text style={styles.titreFilm} numberOfLines={2}>
          {item.title || 'Film inconnu'}
        </Text>

        <Text style={styles.anneeFilm}>
          {item.release_date
            ? item.release_date.substring(0, 4)
            : 'Date inconnue'}
        </Text>
      </TouchableOpacity>
    );
  }

  // EN-TETE DE LA LISTE
  // CETTE PARTIE DEFILERA AVEC LES FILMS
  const enteteListe = (
    <View style={styles.entete}>
      <Text style={styles.titrePage}>
        Découvrir
      </Text>

      <Text style={styles.sousTitre}>
        Découvrez les films et les nouveautés.
      </Text>

      {/* BARRE DE RECHERCHE */}
      <View style={styles.barreRecherche}>
        <Text style={styles.iconeRecherche}>
          ⌕
        </Text>

        <TextInput
          style={styles.input}
          value={recherche}
          onChangeText={setRecherche}
          placeholder="Rechercher un film..."
          placeholderTextColor="#999999"
          autoCorrect={false}
          autoCapitalize="none"
          returnKeyType="search"
          blurOnSubmit={false}
          selectionColor="#E50914"
        />

        {recherche.length > 0 && (
          <TouchableOpacity
            onPress={effacerRecherche}
            style={styles.boutonEffacer}
          >
            <Text style={styles.texteEffacer}>
              ✕
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* TITRE DES FILTRES */}
      <View style={styles.enteteLigne}>
        <Text style={styles.titreSection}>
          Explorer par genre
        </Text>

        {(genreActif || noteMin > 0 || recherche) && (
          <TouchableOpacity onPress={reinitialiser}>
            <Text style={styles.reset}>
              Effacer
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* FILTRES PAR GENRE */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.listeGenres}
        keyboardShouldPersistTaps="always"
      >
        <TouchableOpacity
          style={[
            styles.genreBouton,
            !genreActif && styles.genreActif,
          ]}
          onPress={() => setGenreActif('')}
        >
          <Text
            style={[
              styles.genreTexte,
              !genreActif && styles.genreTexteActif,
            ]}
          >
            Tous
          </Text>
        </TouchableOpacity>

        {genres.map((genre) => (
          <TouchableOpacity
            key={genre.id}
            style={[
              styles.genreBouton,
              genreActif === String(genre.id) &&
                styles.genreActif,
            ]}
            onPress={() => setGenreActif(String(genre.id))}
          >
            <Text
              style={[
                styles.genreTexte,
                genreActif === String(genre.id) &&
                  styles.genreTexteActif,
              ]}
            >
              {genre.name}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* FILTRES PAR NOTE */}
      <Text style={styles.titreSection}>
        Note minimale
      </Text>

      <View style={styles.ligneNotes}>
        {[0, 5, 6, 7, 8].map((note) => (
          <TouchableOpacity
            key={note}
            style={[
              styles.noteBouton,
              noteMin === note && styles.noteActif,
            ]}
            onPress={() => setNoteMin(note)}
          >
            <Text
              style={[
                styles.noteBoutonTexte,
                noteMin === note && styles.noteTexteActif,
              ]}
            >
              {note === 0 ? 'Toutes' : `${note}+ ★`}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* TITRE DES RESULTATS */}
      <View style={styles.ligneResultats}>
        <Text style={styles.titreResultats}>
          {recherche.trim()
            ? 'Résultats de recherche'
            : genreActif || noteMin > 0
              ? 'Films filtrés'
              : 'Tendances du moment'}
        </Text>

        {chargement && (
          <ActivityIndicator
            color="#E50914"
            size="small"
          />
        )}
      </View>

      {erreur !== '' && (
        <Text style={styles.erreur}>
          {erreur}
        </Text>
      )}
    </View>
  );

  // INTERFACE PRINCIPALE
  return (
    <View style={styles.container}>
      <FlatList
        data={films}
        renderItem={afficherFilm}
        keyExtractor={(item) => String(item.id)}
        numColumns={3}
        columnWrapperStyle={styles.ligneFilms}
        contentContainerStyle={styles.listeFilms}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="always"
        keyboardDismissMode="on-drag"

        // LES FILTRES SONT DANS LA LISTE
        // ILS DISPARAISSENT DONC AU DEFILLEMENT
        ListHeaderComponent={enteteListe}

        // MESSAGE SI AUCUN FILM
        ListEmptyComponent={
          chargement ? (
            <ActivityIndicator
              color="#E50914"
              size="large"
              style={styles.indicateurVide}
            />
          ) : (
            <View style={styles.messageVide}>
              <Text style={styles.texteVide}>
                {erreur
                  ? 'Impossible de charger les films.'
                  : 'Aucun film trouvé.'}
              </Text>

              <TouchableOpacity
                style={styles.boutonReessayer}
                onPress={() =>
                  executerRecherche(
                    recherche,
                    genreActif,
                    noteMin
                  )
                }
              >
                <Text style={styles.boutonReessayerTexte}>
                  Réessayer
                </Text>
              </TouchableOpacity>
            </View>
          )
        }

        // CHARGEMENT DES FILMS SUIVANTS
        onEndReached={chargerPlus}
        onEndReachedThreshold={0.5}

        ListFooterComponent={
          chargementPlus ? (
            <ActivityIndicator
              color="#E50914"
              size="large"
              style={styles.indicateurPlus}
            />
          ) : null
        }
      />
    </View>
  );
}

// STYLES DE L'INTERFACE
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#090909',
    paddingHorizontal: 15,
  },

  entete: {
    paddingTop: 18,
  },

  titrePage: {
    color: '#FFFFFF',
    fontSize: 29,
    fontWeight: 'bold',
  },

  sousTitre: {
    color: '#999999',
    fontSize: 13,
    marginTop: 5,
    marginBottom: 18,
  },

  barreRecherche: {
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#252525',
    borderRadius: 8,
    paddingHorizontal: 13,
    borderWidth: 1,
    borderColor: '#383838',
    marginBottom: 23,
  },

  iconeRecherche: {
    color: '#FFFFFF',
    fontSize: 28,
    marginRight: 10,
  },

  input: {
    flex: 1,
    height: 50,
    color: '#FFFFFF',
    fontSize: 15,
    paddingVertical: 0,
  },

  boutonEffacer: {
    padding: 8,
  },

  texteEffacer: {
    color: '#FFFFFF',
    fontSize: 18,
  },

  enteteLigne: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  titreSection: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
  },

  reset: {
    color: '#E50914',
    fontSize: 12,
    marginBottom: 12,
  },

  listeGenres: {
    maxHeight: 42,
    marginBottom: 22,
  },

  genreBouton: {
    backgroundColor: '#252525',
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 20,
    marginRight: 8,
  },

  genreActif: {
    backgroundColor: '#E50914',
  },

  genreTexte: {
    color: '#DDDDDD',
    fontSize: 12,
  },

  genreTexteActif: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },

  ligneNotes: {
    flexDirection: 'row',
    marginBottom: 20,
  },

  noteBouton: {
    backgroundColor: '#252525',
    borderRadius: 7,
    paddingHorizontal: 12,
    paddingVertical: 9,
    marginRight: 8,
  },

  noteActif: {
    backgroundColor: '#E50914',
  },

  noteBoutonTexte: {
    color: '#DDDDDD',
    fontSize: 12,
  },

  noteTexteActif: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },

  ligneResultats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },

  titreResultats: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: 'bold',
  },

  ligneFilms: {
    justifyContent: 'space-between',
  },

  listeFilms: {
    paddingBottom: 30,
  },

  carteFilm: {
    width: '31.8%',
    marginBottom: 18,
  },

  conteneurAffiche: {
    height: 155,
    width: '100%',
    borderRadius: 7,
    overflow: 'hidden',
    backgroundColor: '#252525',
  },

  affiche: {
    width: '100%',
    height: '100%',
  },

  afficheVide: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  texteAfficheVide: {
    color: '#AAAAAA',
    fontSize: 10,
    textAlign: 'center',
  },

  noteBadge: {
    position: 'absolute',
    bottom: 5,
    left: 5,
    backgroundColor: 'rgba(0,0,0,0.85)',
    paddingHorizontal: 6,
    paddingVertical: 4,
    borderRadius: 4,
  },

  noteTexte: {
    color: '#F5C518',
    fontSize: 10,
    fontWeight: 'bold',
  },

  titreFilm: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
    marginTop: 7,
  },

  anneeFilm: {
    color: '#999999',
    fontSize: 10,
    marginTop: 3,
  },

  messageVide: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 35,
  },

  erreur: {
    color: '#FF5555',
    marginBottom: 12,
    fontSize: 12,
  },

  boutonReessayer: {
    backgroundColor: '#E50914',
    padding: 12,
    borderRadius: 7,
    marginTop: 12,
  },

  boutonReessayerTexte: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },

  texteVide: {
    color: '#AAAAAA',
    textAlign: 'center',
    marginTop: 15,
  },

  indicateurVide: {
    marginTop: 30,
  },

  indicateurPlus: {
    marginVertical: 20,
  },
});
