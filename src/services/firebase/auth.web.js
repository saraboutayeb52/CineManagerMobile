import { getAuth } from 'firebase/auth';
import app from './firebaseConfig';

// AUTHENTIFICATION FIREBASE POUR LE WEB
const auth = getAuth(app);

export default auth;