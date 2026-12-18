
const BASE_URL = 'https://api.themoviedb.org/3';

const API_KEY = process.env.EXPO_PUBLIC_TMDB_API_KEY;

// CONFIGURATION DES REQUETES TMDB
async function requeteTMDB(endpoint) {
  if (!API_KEY) {
    throw new Error(
      'Cle API TMDB introuvable. Verifiez votre fichier .env.'
    );
  }

  const separator = endpoint.includes('?') ? '&' : '?';

  const url =
    `${BASE_URL}${endpoint}${separator}` +
    `api_key=${API_KEY}&language=fr-FR`;

  let response;

  try {
    response = await fetch(url);
  } catch (error) {
    throw new Error(
      'Impossible de contacter TMDB. Verifiez votre connexion Internet.'
    );
  }

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error('Cle API TMDB invalide ou non autorisee.');
    }

    if (response.status === 404) {
      throw new Error('Ressource TMDB introuvable.');
    }

    if (response.status >= 500) {
      throw new Error('Serveur TMDB indisponible. Reessayez plus tard.');
    }

    throw new Error(`Erreur TMDB : ${response.status}`);
  }

  return response.json();
}

// RECUPERER LES FILMS POPULAIRES
export async function getFilmsPopulaires(page = 1) {
  const data = await requeteTMDB(
    `/movie/popular?page=${page}`
  );

  return data.results || [];
}

// RECUPERER LES FILMS TENDANCE
export async function getFilmsTendance() {
  const data = await requeteTMDB(
    '/trending/movie/week'
  );

  return data.results || [];
}

// RECUPERER UNE PAGE DE FILMS POPULAIRES
export async function getPageFilmsPopulaires(page = 1) {
  return requeteTMDB(`/movie/popular?page=${page}`);
}

// RECUPERER UNE PAGE DE FILMS TENDANCE
export async function getPageFilmsTendance(page = 1) {
  return requeteTMDB(`/trending/movie/week?page=${page}`);
}

// RECHERCHER DES FILMS PAR TITRE
export async function rechercherFilms(titre, page = 1) {
  const titreEncode = encodeURIComponent(titre.trim());

  return requeteTMDB(
    `/search/movie?query=${titreEncode}&page=${page}&include_adult=false`
  );
}

// RECUPERER LES GENRES DE FILMS
export async function getGenresFilms() {
  const data = await requeteTMDB('/genre/movie/list');

  return data.genres || [];
}

// FILTRER LES FILMS PAR GENRE ET NOTE MINIMALE
export async function filtrerFilms({
  genreId = '',
  noteMin = 0,
  page = 1,
} = {}) {
  let endpoint =
    `/discover/movie?page=${page}` +
    '&sort_by=popularity.desc' +
    '&include_adult=false';

  if (genreId) {
    endpoint += `&with_genres=${genreId}`;
  }

  if (noteMin > 0) {
    endpoint += `&vote_average.gte=${noteMin}`;
  }

  return requeteTMDB(endpoint);
}

// RECUPERER LES DETAILS D'UN FILM
export async function getDetailsFilm(id) {
  return requeteTMDB(
    `/movie/${id}?append_to_response=credits`
  );
}

// RECUPERER LES AVIS PUBLICS TMDB
export async function getAvisFilm(id, page = 1) {
  return requeteTMDB(
    `/movie/${id}/reviews?page=${page}`
  );
}

// CONSTRUIRE L'URL D'UNE AFFICHE
export function getUrlAffiche(path, taille = 'w500') {
  if (!path) {
    return null;
  }

  return `https://image.tmdb.org/t/p/${taille}${path}`;
}
