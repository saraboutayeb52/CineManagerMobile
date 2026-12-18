
import { getAuth } from 'firebase/auth';
import app from './firebaseConfig';

// INITIALISATION FIREBASE AUTH POUR LE WEB
const auth = getAuth(app);

export default auth;
